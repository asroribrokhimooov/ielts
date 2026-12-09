"""Turn scored grammar questions into feedback and practice priorities."""
import json
import sys

TOPICS = {
    "Tenses": ("Zamonlar", "Past Simple va Present Perfect farqini vaqt ko‘rsatkichlari bilan mashq qiling."),
    "Articles": ("Artikllar", "A, an, the va artiklsiz shakllarni kontekstda taqqoslang."),
    "Prepositions": ("Predloglar", "Predloglarni alohida so‘zlar bilan emas, to‘liq birikmalarda takrorlang."),
    "Conditionals": ("Shart gaplar", "Real va faraziy shart gaplar uchun if va natija qismlarini juftlab mashq qiling."),
    "Sentence structure": ("Gap tuzilishi", "Gap bo‘laklari tartibi va ergash gap tuzilishini misollar bilan takrorlang."),
}


def analyze(score, items):
    level, low, high = next(band for band in [("B2", 9, 10), ("B1", 7, 8), ("A2", 4, 6), ("A1", 0, 3)] if band[1] <= score <= band[2])
    breakdown = []
    for topic, (label, suggestion) in TOPICS.items():
        attempts = [item for item in items if item["topic"] == topic]
        breakdown.append({
            "topic": topic,
            "label": label,
            "correct": sum(item["matched"] for item in attempts),
            "total": len(attempts),
            "suggestion": suggestion,
        })

    ranked = sorted(breakdown, key=lambda item: item["correct"] / item["total"])
    if score == len(items):
        focus = None
        summary = "Testdagi barcha javoblaringiz to‘g‘ri. Bilimingizni murakkabroq matn va yozuv mashqlarida sinab ko‘ring."
    else:
        focus = ranked[0]
        summary = (
            f"{len(items)} ta savoldan {score} tasiga to‘g‘ri javob berdingiz. "
            f"Eng ko‘p mashq talab qiladigan mavzulardan biri — {focus['label'].lower()} "
            f"({focus['correct']}/{focus['total']})."
        )

    return {
        "level": level,
        "levelReason": f"Bu testda {low}–{high} ta to‘g‘ri javob {level} darajasiga mos keladi.",
        "summary": summary,
        "topics": breakdown,
        "focus": focus,
    }


if __name__ == "__main__":
    payload = json.load(sys.stdin)
    print(json.dumps(analyze(payload["correct"], payload["items"]), ensure_ascii=False))
