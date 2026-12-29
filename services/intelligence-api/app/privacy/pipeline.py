from __future__ import annotations

import re
import unicodedata
from collections import Counter
from typing import Iterable
from uuid import uuid4

from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig
from presidio_analyzer import RecognizerResult

from app.privacy.audit import LoggingPrivacyAuditSink, PrivacyAuditEvent, PrivacyAuditSink
from app.privacy.detectors import DetectionEngine, PresidioDetectionEngine
from app.privacy.types import (
    Detection,
    OutputDlpDecision,
    PrivacyDecision,
    SanitizedChatRequest,
    SanitizedHistoryMessage,
)


POLICY_VERSION = "privacy-v1.0.0"
BLOCKED_ENTITY_TYPES = {
    "PRIVATE_KEY",
    "API_KEY",
    "AUTH_TOKEN",
    "JWT",
    "CREDENTIAL_ASSIGNMENT",
}
MAX_TEXT_CHARS = 4_000
MAX_OUTPUT_CHARS = 16_000
_INVISIBLE_CONTROLS = {
    "\u200b",
    "\u200e",
    "\u200f",
    "\u202a",
    "\u202b",
    "\u202c",
    "\u202d",
    "\u202e",
    "\u2060",
    "\ufeff",
}


def normalise_text(value: str, *, maximum: int = MAX_TEXT_CHARS) -> str:
    if not isinstance(value, str):
        raise ValueError("text must be a string")
    if len(value) > maximum:
        raise ValueError("text exceeds the configured size limit")

    normalised = unicodedata.normalize("NFKC", value)
    normalised = "".join(
        character
        for character in normalised
        if character not in _INVISIBLE_CONTROLS
        and (unicodedata.category(character) != "Cc" or character in "\n\t")
    )
    normalised = re.sub(r"[ \t]+", " ", normalised).strip()
    if not normalised:
        raise ValueError("text is empty after normalisation")
    return normalised


def _finding_priority(detection: Detection) -> tuple[int, int, float, int]:
    if detection.entity_type in BLOCKED_ENTITY_TYPES:
        priority = 100
    elif detection.entity_type == "HEALTH_INFORMATION":
        priority = 80
    elif detection.entity_type in {
        "ADDRESS",
        "DATE_OF_BIRTH",
        "UK_NINO",
        "UK_NHS_NUMBER",
    }:
        priority = 70
    else:
        priority = 50
    return (
        -priority,
        -(detection.end - detection.start),
        -detection.score,
        detection.start,
    )


def resolve_overlaps(detections: Iterable[Detection]) -> list[Detection]:
    selected: list[Detection] = []
    for candidate in sorted(detections, key=_finding_priority):
        overlaps = any(
            candidate.start < existing.end and existing.start < candidate.end
            for existing in selected
        )
        if not overlaps:
            selected.append(candidate)
    return sorted(selected, key=lambda item: (item.start, item.end))


def _entity_counts(detections: Iterable[Detection]) -> tuple[tuple[str, int], ...]:
    counter = Counter(item.entity_type for item in detections)
    return tuple(sorted((name, count) for name, count in counter.items()))


def _to_presidio_results(detections: Iterable[Detection]) -> list[RecognizerResult]:
    return [
        RecognizerResult(
            entity_type=item.entity_type,
            start=item.start,
            end=item.end,
            score=item.score,
        )
        for item in detections
    ]


class PrivacyPipeline:
    """Seven-stage fail-closed input and output privacy boundary."""

    def __init__(
        self,
        detector: DetectionEngine,
        anonymizer: AnonymizerEngine,
        audit_sink: PrivacyAuditSink | None = None,
        policy_version: str = POLICY_VERSION,
    ) -> None:
        self._detector = detector
        self._anonymizer = anonymizer
        self._audit_sink = audit_sink or LoggingPrivacyAuditSink()
        self.policy_version = policy_version
        self._operators = {
            "DEFAULT": OperatorConfig("replace", {"new_value": "[REDACTED]"}),
        }

    @classmethod
    def create_default(
        cls,
        audit_sink: PrivacyAuditSink | None = None,
    ) -> "PrivacyPipeline":
        detector = PresidioDetectionEngine.create_default()
        return cls(
            detector=detector,
            anonymizer=AnonymizerEngine(),
            audit_sink=audit_sink,
        )

    def _anonymise(self, text: str, detections: list[Detection]) -> str:
        operators = dict(self._operators)
        for entity_type in {item.entity_type for item in detections}:
            operators[entity_type] = OperatorConfig(
                "replace",
                {"new_value": f"[{entity_type}]"},
            )
        result = self._anonymizer.anonymize(
            text=text,
            analyzer_results=_to_presidio_results(detections),
            operators=operators,
        )
        return str(result.text)

    def _emit_audit(
        self,
        *,
        trace_id: str,
        event_type: str,
        outcome: str,
        message_count: int,
        detections: Iterable[Detection] = (),
        reason_code: str | None = None,
    ) -> bool:
        event = PrivacyAuditEvent.create(
            trace_id=trace_id,
            event_type=event_type,
            policy_version=self.policy_version,
            outcome=outcome,
            message_count=message_count,
            entity_counts=_entity_counts(detections),
            reason_code=reason_code,
        )
        try:
            self._audit_sink.write(event)
        except Exception:
            return False
        return True

    def sanitize_chat_request(
        self,
        request: object,
        *,
        trace_id: str | None = None,
    ) -> PrivacyDecision:
        from app.schemas import ChatRequest

        current_trace_id = trace_id or str(uuid4())
        if not isinstance(request, ChatRequest):
            return PrivacyDecision(
                allowed=False,
                sanitized_request=None,
                code="INVALID_PRIVACY_INPUT",
            )

        source_messages = [
            (message.role, message.content) for message in request.history
        ] + [("user", request.message)]

        try:
            normalised_messages = [
                (role, normalise_text(content)) for role, content in source_messages
            ]
            scanned: list[tuple[str, str, list[Detection]]] = []
            for role, content in normalised_messages:
                findings = resolve_overlaps(self._detector.detect(content))
                scanned.append((role, content, findings))
        except Exception:
            audited = self._emit_audit(
                trace_id=current_trace_id,
                event_type="input.scan_failed",
                outcome="blocked",
                message_count=len(source_messages),
                reason_code="PRIVACY_SCAN_UNAVAILABLE",
            )
            return PrivacyDecision(
                allowed=False,
                sanitized_request=None,
                code="PRIVACY_SCAN_UNAVAILABLE"
                if audited
                else "PRIVACY_AUDIT_UNAVAILABLE",
            )

        all_findings = [item for _, _, findings in scanned for item in findings]
        blocked = any(
            item.entity_type in BLOCKED_ENTITY_TYPES for item in all_findings
        )
        if blocked:
            audited = self._emit_audit(
                trace_id=current_trace_id,
                event_type="input.blocked",
                outcome="blocked",
                message_count=len(source_messages),
                detections=all_findings,
                reason_code="HIGH_RISK_SECRET_DETECTED",
            )
            return PrivacyDecision(
                allowed=False,
                sanitized_request=None,
                code="HIGH_RISK_SECRET_DETECTED"
                if audited
                else "PRIVACY_AUDIT_UNAVAILABLE",
            )

        try:
            safe_messages: list[tuple[str, str]] = []
            for role, text, findings in scanned:
                safe_text = self._anonymise(text, findings) if findings else text
                residual = self._detector.detect(safe_text)
                if residual:
                    raise RuntimeError("sanitisation verification failed")
                safe_messages.append((role, safe_text))
        except Exception:
            audited = self._emit_audit(
                trace_id=current_trace_id,
                event_type="input.sanitisation_failed",
                outcome="blocked",
                message_count=len(source_messages),
                detections=all_findings,
                reason_code="SANITISATION_VERIFICATION_FAILED",
            )
            return PrivacyDecision(
                allowed=False,
                sanitized_request=None,
                code="SANITISATION_VERIFICATION_FAILED"
                if audited
                else "PRIVACY_AUDIT_UNAVAILABLE",
            )

        safe_history = tuple(
            SanitizedHistoryMessage(role=role, content=text)
            for role, text in safe_messages[:-1]
        )
        safe_request = SanitizedChatRequest(
            conversation_id=request.conversation_id,
            page_path=request.page_path,
            mode=request.mode,
            message=safe_messages[-1][1],
            history=safe_history,
            policy_version=self.policy_version,
            entity_counts=_entity_counts(all_findings),
        )
        audited = self._emit_audit(
            trace_id=current_trace_id,
            event_type="input.sanitised",
            outcome="sanitised" if all_findings else "allowed",
            message_count=len(source_messages),
            detections=all_findings,
        )
        if not audited:
            return PrivacyDecision(
                allowed=False,
                sanitized_request=None,
                code="PRIVACY_AUDIT_UNAVAILABLE",
            )
        return PrivacyDecision(
            allowed=True,
            sanitized_request=safe_request,
            code=None,
        )

    def sanitize_output(
        self,
        text: str,
        *,
        trace_id: str | None = None,
        allowed_public_person_names: Iterable[str] = (),
    ) -> OutputDlpDecision:
        current_trace_id = trace_id or str(uuid4())
        try:
            normalised = normalise_text(text, maximum=MAX_OUTPUT_CHARS)
            findings = resolve_overlaps(self._detector.detect(normalised))
        except Exception:
            audited = self._emit_audit(
                trace_id=current_trace_id,
                event_type="output.scan_failed",
                outcome="blocked",
                message_count=1,
                reason_code="OUTPUT_DLP_UNAVAILABLE",
            )
            return OutputDlpDecision(
                allowed=False,
                safe_text=None,
                code="OUTPUT_DLP_UNAVAILABLE"
                if audited
                else "PRIVACY_AUDIT_UNAVAILABLE",
                entity_counts=(),
            )

        allowlisted_names = {
            name.casefold().strip() for name in allowed_public_person_names
        }
        findings = [
            item
            for item in findings
            if not (
                item.entity_type == "PERSON"
                and normalised[item.start:item.end].casefold().strip()
                in allowlisted_names
            )
        ]
        if any(item.entity_type in BLOCKED_ENTITY_TYPES for item in findings):
            audited = self._emit_audit(
                trace_id=current_trace_id,
                event_type="output.blocked",
                outcome="blocked",
                message_count=1,
                detections=findings,
                reason_code="OUTPUT_SECRET_DETECTED",
            )
            return OutputDlpDecision(
                allowed=False,
                safe_text=None,
                code="OUTPUT_SECRET_DETECTED"
                if audited
                else "PRIVACY_AUDIT_UNAVAILABLE",
                entity_counts=_entity_counts(findings),
            )

        try:
            safe_text = self._anonymise(normalised, findings) if findings else normalised
            if self._detector.detect(safe_text):
                raise RuntimeError("output DLP verification failed")
        except Exception:
            audited = self._emit_audit(
                trace_id=current_trace_id,
                event_type="output.sanitisation_failed",
                outcome="blocked",
                message_count=1,
                detections=findings,
                reason_code="OUTPUT_DLP_VERIFICATION_FAILED",
            )
            return OutputDlpDecision(
                allowed=False,
                safe_text=None,
                code="OUTPUT_DLP_VERIFICATION_FAILED"
                if audited
                else "PRIVACY_AUDIT_UNAVAILABLE",
                entity_counts=_entity_counts(findings),
            )

        audited = self._emit_audit(
            trace_id=current_trace_id,
            event_type="output.checked",
            outcome="redacted" if findings else "allowed",
            message_count=1,
            detections=findings,
        )
        if not audited:
            return OutputDlpDecision(
                allowed=False,
                safe_text=None,
                code="PRIVACY_AUDIT_UNAVAILABLE",
                entity_counts=_entity_counts(findings),
            )
        return OutputDlpDecision(
            allowed=True,
            safe_text=safe_text,
            code=None,
            entity_counts=_entity_counts(findings),
        )
