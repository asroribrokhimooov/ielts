"""IELTS-style objective estimates, writing observations and study priorities."""
import json
import math
import re
import sys
from collections import Counter

SKILLS = ["listening", "reading", "writing", "speaking"]
ANCHORS = {
    "listening": [(0, 0), (6, 3), (10, 4), (16, 5), (23, 6), (30, 7), (35, 8), (39, 9)],
    "academic": [(0, 0), (6, 3), (10, 4), (15, 5), (23, 6), (30, 7), (35, 8), (39, 9)],
    "general": [(0, 0), (10, 3), (15, 4), (23, 5), (30, 6), (35, 7), (38, 8), (40, 9)],
}
FOCUS = {
    "listening": ("Diqqat bilan tinglash", "Audio eshiting, javoblarni yozing va xatolarni transkriptda tekshiring."),
    "reading": ("Matndan dalil topish", "Matn va savoldagi parafrazni topib, har bir javobga dalil belgilang."),
    "writing": ("Dalilni rivojlantirish", "Task 2 javobini yozing, dalil va misollarni tekshirib, keyin tahrirlang."),
    "speaking": ("Javobni kengaytirish", "Ovoz yozib, javob → sabab → misol tartibini mashq qiling."),
}


def round_band(value):
    return math.floor(value * 2 + 0.5) / 2


def objective_band(correct, key):
    points = ANCHORS[key]
    for (low, band), (high, next_band) in zip(points, points[1:]):
        if correct <= high:
            return round_band(band + (correct - low) / (high - low) * (next_band - band))
    return points[-1][1]


def writing_feedback(task):
    text = task["answer"]
    words = re.findall(r"\b[\w]+(?:['’-][\w]+)*\b", text)
    count = len(words)
    paragraphs = len([block for block in re.split(r"\n\s*\n", text.strip()) if block.strip()])
    target = task["words"]
    if count < target:
        note = f"Talab etilgan {target} so‘zdan {target - count} ta kam. Savolning barcha qismlariga javob va izoh qo‘shing."
    elif paragraphs < 3:
        note = "Kirish, asosiy fikrlar va yakunni alohida paragraflarga ajratib, o‘tishlarni tekshiring."
    else:
        note = "Har bir asosiy fikrga dalil keltiring va javob savolning barcha qismlarini qamrab olganini tekshiring."
    sentences = re.split(r"(?<=[.!?])\s+", text.strip()) if text.strip() else []
    longest = max(sentences, key=lambda sentence: len(sentence.split()), default="")
    evidence = longest if len(longest.split()) > 35 else ""
    revision = "Bu gapni mazmunni saqlagan holda ikki qisqa gapga ajratib ko‘ring." if evidence else "Bitta asosiy fikrni tanlab, uning sababini va aniq misolini matnga qo‘shing."
    repeated = Counter(word.lower() for word in words if len(word) >= 5).most_common(4)
    signals = [f"{count} so‘z, {paragraphs} paragraf, {len(sentences)} gap"]
    if repeated and repeated[0][1] >= 4:
        signals.append(f"‘{repeated[0][0]}’ so‘zi {repeated[0][1]} marta ishlatilgan. Takrorlar mazmunga mosligini tekshiring.")
    prompt = task["text"].lower()
    if "comparisons" in prompt:
        checklist = ["Umumiy tendensiyani aytdingizmi?", "Asosiy farqlarni sonlar bilan ko‘rsatdingizmi?"]
    elif "discuss both views" in prompt:
        checklist = ["Har ikkala nuqtai nazarni yoritdingizmi?", "O‘z fikringiz butun matnda izchilmi?"]
    elif "letter" in prompt:
        checklist = ["Xatning maqsadi boshida aniqmi?", "So‘ralgan barcha bandlar va mos murojaat uslubi bormi?"]
    else:
        checklist = ["Savoldagi har bir vazifaga javob berdingizmi?", "Har bir asosiy fikr sabab yoki misol bilan rivojlantirilganmi?"]
    return {"title": task["title"], "words": count, "target": target, "paragraphs": paragraphs,
            "note": note, "evidence": evidence[:240], "revision": revision,
            "signals": signals, "checklist": checklist, "answer": text}


def analyze(data):
    breakdown = {}
    bands = {}
    for skill in SKILLS[:2]:
        items = [item for item in data["items"] if item["skill"] == skill]
        if not items:
            continue
        correct = sum(item["matched"] for item in items)
        breakdown[skill] = {"correct": correct, "total": len(items)}
        if len(items) == 40:
            bands[skill] = objective_band(correct, "listening" if skill == "listening" else data["module"])
    for skill, ratings in data["ratings"].items():
        bands[skill] = round_band(sum(ratings) / 4)
    overall = round_band(sum(bands.values()) / 4) if len(bands) == 4 else None
    return {
        "breakdown": breakdown, "bands": bands, "overall": overall, "ratings": data["ratings"],
        "writing": [writing_feedback(task) for task in data["writing"]],
    }


def plan(data):
    scores = data["scores"]
    goal = max(data["target"], data["minimum"])
    accuracy = data.get("accuracy", {})
    priority = sorted(SKILLS, key=lambda skill: (
        scores.get(skill, goal - 0.5) - goal + (accuracy.get(skill, 0.75) - 0.75),
        skill not in accuracy,
    ))
    tasks = []
    for index, skill in enumerate(priority):
        title, detail = FOCUS[skill]
        minutes = data["minutes"] if index == 0 else max(5, math.floor(data["minutes"] * 0.7))
        tasks.append({"skill": skill, "title": title, "detail": detail, "minutes": minutes})
    days = data.get("days")
    if days is not None and 0 <= days <= 7:
        checkpoint = "Imtihon yaqin. Navbatdagi vaqtli sinovda javob tezligi va aniqligini tekshiring."
    elif scores and any(score < data["minimum"] for score in scores.values()):
        checkpoint = "Keyingi sinovda eng zaif ko‘nikmani minimum bandga yaqinlashtirishga e’tibor bering."
    else:
        checkpoint = "Hafta oxirida yangi variant ishlab, ko‘nikmalaringizni tekshiring."
    return {"tasks": tasks, "checkpoint": checkpoint}


if __name__ == "__main__":
    payload = json.load(sys.stdin)
    result = plan(payload) if payload["action"] == "plan" else analyze(payload)
    print(json.dumps(result, ensure_ascii=False))
