from __future__ import annotations

import logging

import pytest
from presidio_anonymizer import AnonymizerEngine

from app.privacy.audit import PrivacyAuditEvent
from app.privacy.detectors import PresidioDetectionEngine
from app.privacy.egress import build_provider_payload
from app.privacy.pipeline import PrivacyPipeline
from app.schemas import ChatMessage, ChatRequest


class RecordingAuditSink:
    def __init__(self) -> None:
        self.events: list[PrivacyAuditEvent] = []

    def write(self, event: PrivacyAuditEvent) -> None:
        self.events.append(event)


class FailingAuditSink:
    def write(self, event: PrivacyAuditEvent) -> None:
        del event
        raise RuntimeError("audit backend unavailable")


class FailingDetector:
    def detect(self, text: str):
        del text
        raise RuntimeError("detector unavailable")


@pytest.fixture(scope="module")
def real_detector() -> PresidioDetectionEngine:
    return PresidioDetectionEngine.create_default()


@pytest.fixture
def audit_sink() -> RecordingAuditSink:
    return RecordingAuditSink()


@pytest.fixture
def pipeline(
    real_detector: PresidioDetectionEngine,
    audit_sink: RecordingAuditSink,
) -> PrivacyPipeline:
    return PrivacyPipeline(
        detector=real_detector,
        anonymizer=AnonymizerEngine(),
        audit_sink=audit_sink,
    )


def make_request(
    message: str,
    history: list[ChatMessage] | None = None,
) -> ChatRequest:
    return ChatRequest(
        conversation_id="conversation-privacy-test",
        page_path="/projects/saha",
        mode="recruiter",
        message=message,
        history=history or [],
    )


def test_email_and_phone_are_replaced_before_provider_egress(
    pipeline: PrivacyPipeline,
) -> None:
    decision = pipeline.sanitize_chat_request(
        make_request("Email alice@example.com or call +44 7700 900123."),
        trace_id="trace-privacy-001",
    )

    assert decision.allowed is True
    assert decision.sanitized_request is not None
    safe_text = decision.sanitized_request.message
    assert "alice@example.com" not in safe_text
    assert "+44 7700 900123" not in safe_text
    assert "[EMAIL_ADDRESS]" in safe_text
    assert "EMAIL_ADDRESS" in dict(decision.sanitized_request.entity_counts)


def test_person_name_is_detected_by_english_ner(
    pipeline: PrivacyPipeline,
) -> None:
    decision = pipeline.sanitize_chat_request(
        make_request("My name is John Smith. Please explain the portfolio."),
    )

    assert decision.allowed is True
    assert decision.sanitized_request is not None
    assert "John Smith" not in decision.sanitized_request.message
    assert "PERSON" in dict(decision.sanitized_request.entity_counts)


def test_uk_nino_and_valid_nhs_number_are_tokenised(
    pipeline: PrivacyPipeline,
) -> None:
    decision = pipeline.sanitize_chat_request(
        make_request("My identifiers are AB 12 34 56 C and NHS number 943 476 5919."),
    )

    assert decision.allowed is True
    assert decision.sanitized_request is not None
    safe_text = decision.sanitized_request.message
    assert "AB 12 34 56 C" not in safe_text
    assert "943 476 5919" not in safe_text
    assert "UK_NINO" in dict(decision.sanitized_request.entity_counts)
    assert "UK_NHS_NUMBER" in dict(decision.sanitized_request.entity_counts)


def test_health_context_and_date_of_birth_are_replaced(
    pipeline: PrivacyPipeline,
) -> None:
    decision = pipeline.sanitize_chat_request(
        make_request("My diagnosis is diabetes and my date of birth is 26/03/2000."),
    )

    assert decision.allowed is True
    assert decision.sanitized_request is not None
    safe_text = decision.sanitized_request.message
    assert "diabetes" not in safe_text
    assert "26/03/2000" not in safe_text
    assert "HEALTH_INFORMATION" in dict(decision.sanitized_request.entity_counts)
    assert "DATE_OF_BIRTH" in dict(decision.sanitized_request.entity_counts)


def test_high_risk_api_credentials_are_blocked_not_forwarded(
    pipeline: PrivacyPipeline,
) -> None:
    fake_token = "ghp_" + ("A" * 36)
    decision = pipeline.sanitize_chat_request(
        make_request(f"My test token is {fake_token}."),
    )

    assert decision.allowed is False
    assert decision.sanitized_request is None
    assert decision.code == "HIGH_RISK_SECRET_DETECTED"


def test_history_is_sanitised_as_well_as_the_current_message(
    pipeline: PrivacyPipeline,
) -> None:
    decision = pipeline.sanitize_chat_request(
        make_request(
            "Explain the project.",
            history=[ChatMessage(role="user", content="My email is old@example.com.")],
        ),
    )

    assert decision.allowed is True
    assert decision.sanitized_request is not None
    assert "old@example.com" not in decision.sanitized_request.history[0].content
    assert "[EMAIL_ADDRESS]" in decision.sanitized_request.history[0].content


def test_provider_egress_requires_sanitised_capability(
    pipeline: PrivacyPipeline,
) -> None:
    raw_request = make_request("Contact alice@example.com")
    with pytest.raises(TypeError):
        build_provider_payload(raw_request)  # type: ignore[arg-type]

    decision = pipeline.sanitize_chat_request(raw_request)
    assert decision.allowed is True
    assert decision.sanitized_request is not None
    payload = build_provider_payload(decision.sanitized_request)

    serialised = repr(payload)
    assert "alice@example.com" not in serialised
    assert "[EMAIL_ADDRESS]" in serialised
    assert payload["privacy_policy_version"] == "privacy-v1.0.0"


def test_output_dlp_redacts_personal_data_and_preserves_allowlisted_public_name(
    pipeline: PrivacyPipeline,
) -> None:
    result = pipeline.sanitize_output(
        "Muhammed Murshid can be contacted at visitor@example.com.",
        allowed_public_person_names=["Muhammed Murshid"],
    )

    assert result.allowed is True
    assert result.safe_text is not None
    assert "Muhammed Murshid" in result.safe_text
    assert "visitor@example.com" not in result.safe_text
    assert "[EMAIL_ADDRESS]" in result.safe_text


def test_output_dlp_blocks_secret_material(pipeline: PrivacyPipeline) -> None:
    fake_token = "ghp_" + ("B" * 36)
    result = pipeline.sanitize_output(f"Here is a token: {fake_token}")

    assert result.allowed is False
    assert result.safe_text is None
    assert result.code == "OUTPUT_SECRET_DETECTED"


def test_audit_events_contain_categories_but_never_detected_values(
    pipeline: PrivacyPipeline,
    audit_sink: RecordingAuditSink,
) -> None:
    raw_email = "private.person@example.com"
    decision = pipeline.sanitize_chat_request(make_request(f"My email is {raw_email}."))

    assert decision.allowed is True
    assert len(audit_sink.events) == 1
    event_payload = repr(audit_sink.events[0].to_safe_dict())
    assert "EMAIL_ADDRESS" in event_payload
    assert raw_email not in event_payload
    assert "message" not in audit_sink.events[0].to_safe_dict()


def test_logging_audit_sink_does_not_emit_raw_message(
    real_detector: PresidioDetectionEngine,
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.INFO, logger="murshi.privacy.audit")
    pipeline = PrivacyPipeline(
        detector=real_detector,
        anonymizer=AnonymizerEngine(),
    )
    raw_email = "not-in-logs@example.com"
    result = pipeline.sanitize_chat_request(make_request(f"Use {raw_email} please."))

    assert result.allowed is True
    assert raw_email not in caplog.text
    assert "privacy_audit" in caplog.text
    assert "EMAIL_ADDRESS" in caplog.text


def test_detector_failure_fails_closed() -> None:
    pipeline = PrivacyPipeline(
        detector=FailingDetector(),
        anonymizer=AnonymizerEngine(),
        audit_sink=RecordingAuditSink(),
    )
    decision = pipeline.sanitize_chat_request(make_request("Do not forward this text."))

    assert decision.allowed is False
    assert decision.sanitized_request is None
    assert decision.code == "PRIVACY_SCAN_UNAVAILABLE"


def test_audit_failure_fails_closed(
    real_detector: PresidioDetectionEngine,
) -> None:
    pipeline = PrivacyPipeline(
        detector=real_detector,
        anonymizer=AnonymizerEngine(),
        audit_sink=FailingAuditSink(),
    )
    decision = pipeline.sanitize_chat_request(make_request("A normal question."))

    assert decision.allowed is False
    assert decision.sanitized_request is None
    assert decision.code == "PRIVACY_AUDIT_UNAVAILABLE"


def test_unicode_and_invisible_control_normalisation() -> None:
    from app.privacy.pipeline import normalise_text

    normalised = normalise_text("  Ｅｍａｉｌ\u200b: person@example.com\x00  ")

    assert "Ｅｍａｉｌ" not in normalised
    assert "\u200b" not in normalised
    assert "\x00" not in normalised
    assert "Email" in normalised


def test_residual_detector_does_not_flag_clean_email_phone_sentence(
    real_detector: PresidioDetectionEngine,
) -> None:
    from app.privacy.pipeline import _residual_findings, resolve_overlaps

    text = "Email alice@example.com or call +44 7700 900123."
    findings = resolve_overlaps(real_detector.detect(text))
    safe_text = AnonymizerEngine().anonymize(
        text=text,
        analyzer_results=[
            __import__("presidio_analyzer").RecognizerResult(
                entity_type=item.entity_type,
                start=item.start,
                end=item.end,
                score=item.score,
            )
            for item in findings
        ],
        operators={
            item.entity_type: __import__(
                "presidio_anonymizer.entities", fromlist=["OperatorConfig"]
            ).OperatorConfig("replace", {"new_value": f"[{item.entity_type}]"})
            for item in findings
        },
    ).text

    residual = _residual_findings(real_detector, safe_text)

    assert residual == [], [
        (item.entity_type, safe_text[item.start:item.end]) for item in residual
    ]
