from __future__ import annotations

import math
import re
from collections import Counter
from typing import Sequence


_TOKEN = re.compile(r"(?u)[a-z0-9][a-z0-9_'-]{1,}")
_STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how",
    "i", "in", "is", "it", "me", "of", "on", "or", "our", "that", "the",
    "their", "this", "to", "was", "we", "what", "when", "where", "which",
    "with", "you", "your",
}
_RRF_K = 60


def _tokens(text: str) -> list[str]:
    return [
        token
        for token in _TOKEN.findall(text.casefold())
        if token not in _STOPWORDS
    ]


def bm25_ranks(query: str, documents: Sequence[str]) -> dict[int, int]:
    """Rank only the dense candidate set; this is reranking, not independent lexical recall."""
    terms = _tokens(query)
    if not terms or not documents:
        return {}

    tokenised = [_tokens(document) for document in documents]
    lengths = [len(tokens) for tokens in tokenised]
    average_length = sum(lengths) / max(1, len(lengths))
    document_frequency: Counter[str] = Counter()
    frequencies = [Counter(tokens) for tokens in tokenised]

    for counts in frequencies:
        document_frequency.update(counts.keys())

    scores: list[tuple[int, float]] = []
    total = len(documents)
    for index, counts in enumerate(frequencies):
        score = 0.0
        length = lengths[index]
        for term in set(terms):
            frequency = counts.get(term, 0)
            if not frequency:
                continue
            df = document_frequency[term]
            inverse_frequency = math.log(
                1 + (total - df + 0.5) / (df + 0.5)
            )
            denominator = frequency + 1.5 * (
                1 - 0.75 + 0.75 * length / max(1.0, average_length)
            )
            score += inverse_frequency * frequency * 2.5 / denominator
        if score > 0 and math.isfinite(score):
            scores.append((index, score))

    scores.sort(key=lambda item: (-item[1], item[0]))
    return {index: rank for rank, (index, _) in enumerate(scores, start=1)}


def reciprocal_rank_fusion(
    dense_rank: int,
    lexical_rank: int | None,
) -> float:
    if dense_rank < 1:
        raise ValueError("dense_rank must be positive")
    score = 1 / (_RRF_K + dense_rank)
    if lexical_rank is not None:
        if lexical_rank < 1:
            raise ValueError("lexical_rank must be positive")
        score += 1 / (_RRF_K + lexical_rank)
    return score
