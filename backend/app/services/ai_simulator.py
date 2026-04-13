import hashlib
import random
import uuid
from datetime import datetime
from typing import List, Tuple

from ..models import Claim, Report, Score, Source, Rebuttal, ClaimStatus, SourceType


FAKE_SOURCES = [
    ("https://www.riа.ru/documents/12345", SourceType.REGISTRY, 95),
    ("https://www.gov.ru/orders/56789", SourceType.REGISTRY, 98),
    ("https://www.ria.ru/fake-news/2024", SourceType.MEDIA, 85),
    ("https://www.interfax.ru/society/789", SourceType.MEDIA, 88),
]

MANIPULATION_TEMPLATES = [
    {
        "title": "[Искажение] Увеличение цифр",
        "description": "Числовые значения намеренно преувеличены для усиления эмоционального эффекта",
        "type": "numbers",
    },
    {
        "title": "[Дата] Изменение сроков",
        "description": "Даты вступления изменены на более близкие для создания срочности",
        "type": "dates",
    },
    {
        "title": "[Источник] Выдуманные цитаты",
        "description": "Приписаны слова официальным лицам, которые не давали таких комментариев",
        "type": "quotes",
    },
    {
        "title": "[Контекст] Искажение смысла",
        "description": "Цитата вырвана из контекста и использована с противоположным смыслом",
        "type": "context",
    },
]


VERDICTS = [
    (
        5,
        25,
        "Фейк",
        "Это полностью выдуманная информация, не подтвержденная официальными источниками",
    ),
    (
        15,
        35,
        "Фейк / Манипуляция",
        "Содержит намеренные искажения фактов и манипулятивные приемы",
    ),
    (45, 55, "Частично недостоверно", "Встречаются неточности в цифрах и датах"),
    (
        70,
        85,
        "Преимущественно правда",
        "Информация соответствует фактам с незначительными неточностями",
    ),
    (90, 100, "Правда", "Информация подтверждена официальными источниками"),
]


def generate_hash(content: str) -> str:
    return hashlib.sha256(content.encode()).hexdigest()


def simulate_rag_analysis(content: str) -> Tuple[int, str, List[dict], List[Source]]:
    content_lower = content.lower()

    if any(word in content_lower for word in ["штраф", "новый", "запрет", "власть"]):
        fake_chance = random.choice([True, False, False])
    else:
        fake_chance = random.choice([True, False])

    if fake_chance:
        score_range = random.choice(VERDICTS[:3])
    else:
        score_range = random.choice(VERDICTS[3:])

    score_value = random.randint(*score_range)
    verdicts = [v for v in VERDICTS if v[0] <= score_value <= v[1]]
    verdict_text, summary = (
        verdicts[0][2],
        verdicts[0][3] if verdicts else (VERDICTS[0][2], VERDICTS[0][3]),
    )

    num_contradictions = 0 if score_value > 70 else random.randint(1, 4)
    contradictions = []

    for i in range(num_contradictions):
        template = random.choice(MANIPULATION_TEMPLATES)
        contradictions.append(
            {
                "id": i + 1,
                "title": template["title"],
                "description": template["description"],
                "original_text": "В официальном документе указано иное значение",
                "fake_text": content[:100] + "...",
            }
        )

    sources = []
    for i, (url, src_type, trust) in enumerate(FAKE_SOURCES[: random.randint(1, 3)]):
        source = Source(
            id=uuid.uuid4(),
            url=url,
            source_type=src_type,
            trust_level=trust,
            retrieved_at=datetime.utcnow(),
        )
        sources.append(source)

    return score_value, summary, contradictions, sources


def create_report_and_score(claim: Claim, content: str) -> Tuple[Report, Score]:
    score_value, summary, contradictions, sources = simulate_rag_analysis(content)

    if score_value < 30:
        verdict = "Фейк"
    elif score_value < 60:
        verdict = "Манипуляция"
    elif score_value < 80:
        verdict = "Частично недостоверно"
    else:
        verdict = "Правда"

    report = Report(
        id=uuid.uuid4(),
        claim_id=claim.id,
        summary_text=f"{summary}. Данная информация требует дополнительной проверки.",
        contradictions_found=len(contradictions),
        generated_at=datetime.utcnow(),
    )

    if score_value >= 80:
        confidence = "High"
    elif score_value >= 50:
        confidence = "Medium"
    else:
        confidence = "Low"

    score = Score(
        id=uuid.uuid4(),
        claim_id=claim.id,
        score_value=score_value,
        confidence_level=confidence,
        calculated_at=datetime.utcnow(),
    )

    return report, score, sources
