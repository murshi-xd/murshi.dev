from __future__ import annotations

import re
from typing import Protocol

from presidio_analyzer import AnalyzerEngine, Pattern, PatternRecognizer
from presidio_analyzer.nlp_engine import NlpEngineProvider

from app.privacy.types import Detection


class DetectionEngine(Protocol):
    def detect(self, text: str) -> list[Detection]: ...


def _digits(value: str) -> str:
    return re.sub(r"\D", "", value)


def _is_luhn_valid(value: str) -> bool:
    digits = _digits(value)
    if not 13 <= len(digits) <= 19:
        return False
    checksum = 0
    parity = len(digits) % 2
    for index, character in enumerate(digits):
        number = int(character)
        if index % 2 == parity:
            number *= 2
            if number > 9:
                number -= 9
        checksum += number
    return checksum % 10 == 0


def _is_uk_nhs_number_valid(value: str) -> bool:
    digits = _digits(value)
    if len(digits) != 10:
        return False
    weighted_sum = sum(
        int(digit) * weight
        for digit, weight in zip(digits[:9], range(10, 1, -1))
    )
    check_digit = 11 - (weighted_sum % 11)
    if check_digit == 11:
        check_digit = 0
    if check_digit == 10:
        return False
    return check_digit == int(digits[9])


_NON_PERSON_PERSON_TERMS = {
    "email",
    "phone",
    "call",
    "text",
    "message",
    "contact",
    "number",
    "website",
    "portfolio",
}


_SECRET_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "PRIVATE_KEY",
        re.compile(
            r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----[\s\S]+?-----END (?:[A-Z0-9 ]+ )?PRIVATE KEY-----",
            re.IGNORECASE,
        ),
    ),
    (
        "API_KEY",
        re.compile(
            r"\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16})\b"
        ),
    ),
    (
        "AUTH_TOKEN",
        re.compile(r"\bBearer\s+[A-Za-z0-9._~+/=-]{12,}", re.IGNORECASE),
    ),
    (
        "JWT",
        re.compile(r"\b[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b"),
    ),
    (
        "CREDENTIAL_ASSIGNMENT",
        re.compile(
            r"""\b(?:password|passwd|client[_-]?secret|api[_-]?key|access[_-]?token|refresh[_-]?token)\b\s*[:=]\s*["']?[^\s"' ,;]{8,}""",
            re.IGNORECASE,
        ),
    ),
)


class PresidioDetectionEngine:
    """Presidio recognisers plus explicitly-scoped secret detectors."""

    def __init__(self, analyzer: AnalyzerEngine) -> None:
        self._analyzer = analyzer

    @classmethod
    def create_default(cls) -> "PresidioDetectionEngine":
        nlp_configuration = {
            "nlp_engine_name": "spacy",
            "models": [{"lang_code": "en", "model_name": "en_core_web_sm"}],
        }
        nlp_engine = NlpEngineProvider(
            nlp_configuration=nlp_configuration
        ).create_engine()
        analyzer = AnalyzerEngine(
            nlp_engine=nlp_engine,
            supported_languages=["en"],
            default_score_threshold=0.35,
            log_decision_process=False,
        )

        custom_recognizers = (
            (
                "UK_NINO",
                r"\b(?!BG|GB|NK|KN|TN|NT|ZZ)[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b",
                0.9,
            ),
            ("UK_NHS_NUMBER", r"\b\d{3}[ -]?\d{3}[ -]?\d{4}\b", 0.85),
            (
                "DATE_OF_BIRTH",
                r"\b(?:date of birth|dob|born on)\s*(?:is|:)?\s*\d{1,2}[/-]\d{1,2}[/-](?:19|20)\d{2}\b",
                0.9,
            ),
            (
                "ADDRESS",
                r"\b(?:my|home|work|current)\s+(?:address|postcode|postal code)\s*(?:is|:)?\s*[^,;\n]{5,120}",
                0.85,
            ),
            (
                "HEALTH_INFORMATION",
                r"\b(?:my|patient(?:'s)?|his|her)\s+(?:diagnosis|condition|medication|treatment|medical history)\s*(?:is|:)?\s*[^,;.!?\n]{2,80}?(?=\s+(?:and|but|with)\b|[,.!?;\n]|$)",
                0.9,
            ),
            (
                "HEALTH_INFORMATION",
                r"\b(?:I have been diagnosed with|patient was diagnosed with)\s+[^,;.!?\n]{2,100}",
                0.9,
            ),
        )
        for entity_type, pattern, score in custom_recognizers:
            analyzer.registry.add_recognizer(
                PatternRecognizer(
                    supported_entity=entity_type,
                    name=f"Murshi {entity_type} recogniser",
                    patterns=[
                        Pattern(
                            name=f"murshi-{entity_type.lower()}",
                            regex=pattern,
                            score=score,
                        )
                    ],
                    supported_language="en",
                )
            )
        return cls(analyzer)

    def detect(self, text: str) -> list[Detection]:
        detections: list[Detection] = []
        results = self._analyzer.analyze(text=text, language="en")

        for result in results:
            start = int(result.start)
            end = int(result.end)
            if start < 0 or end <= start or end > len(text):
                continue

            value = text[start:end]
            entity_type = str(result.entity_type)
            non_pii_ner_types = {
                "ORGANIZATION",
                "ORG",
                "LOCATION",
                "GPE",
                "FAC",
                "EVENT",
                "PRODUCT",
                "WORK_OF_ART",
                "LAW",
                "LANGUAGE",
                "NORP",
                "CARDINAL",
                "ORDINAL",
                "DATE_TIME",
            }
            if entity_type in non_pii_ner_types:
                continue
            if entity_type == "PERSON" and value.strip().casefold() in _NON_PERSON_PERSON_TERMS:
                continue
            if entity_type == "CREDIT_CARD" and not _is_luhn_valid(value):
                continue
            if entity_type == "UK_NHS_NUMBER" and not _is_uk_nhs_number_valid(value):
                continue

            detections.append(
                Detection(
                    entity_type=entity_type,
                    start=start,
                    end=end,
                    score=float(result.score),
                )
            )

        for entity_type, pattern in _SECRET_PATTERNS:
            for match in pattern.finditer(text):
                detections.append(
                    Detection(
                        entity_type=entity_type,
                        start=match.start(),
                        end=match.end(),
                        score=1.0,
                    )
                )

        unique: dict[tuple[int, int, str], Detection] = {}
        for detection in detections:
            key = (detection.start, detection.end, detection.entity_type)
            previous = unique.get(key)
            if previous is None or detection.score > previous.score:
                unique[key] = detection
        return list(unique.values())
