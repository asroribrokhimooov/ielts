"""Transparent, local IELTS writing and conversation feedback."""
from collections import Counter
import json
import re
import sys

WORDS = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)*")
STOP = set(("there these those this their they them should would could about which where while often being "
            "because with have when some each every explain people discuss answer writing what from also "
            "than such both most more best opinion believe agree disagree example write essay").split())
TRANSITIONS = re.compile(r"\b(?:however|although|whereas|therefore|in contrast|as a result|on the other hand|for example|for instance|overall|in conclusion)\b", re.I)
LANGUAGE_RULES = [
    (re.compile(r"\b(?:people|children|students|workers)\s+(?:is|has|was)\b", re.I),
     "Ega va fe’l mosligi", "Ko‘plikdagi ega bilan fe’l shaklini qayta tekshiring."),
    (re.compile(r"\b(?:more better|more worse|most best|most worst)\b", re.I),
     "Qiyosiy daraja", "Bitta qiyosiy yoki orttirma daraja shaklini tanlang."),
    (re.compile(r"\b(?:informations|advices|equipments|furnitures)\b", re.I),
     "Sanalmas ot", "Umumiy ma’noda bu ot odatda ko‘plik qo‘shimchasini olmaydi."),
    (re.compile(r"\b(?:discuss about|despite of|according to me)\b", re.I),
     "So‘z birikmasi", "Fe’l yoki bog‘lovchidan keyin qaysi predlog kerakligini tekshiring."),
    (re.compile(r"\b(?:every|each)\s+(?:students|people|children|workers)\b", re.I),
     "Aniqlovchi va ot", "Each yoki every dan keyingi ot odatda birlikda keladi."),
    (re.compile(r"\bi\b"), "Bosh harf", "Ingliz tilida «I» bosh harf bilan yoziladi."),
]


def words(text):
    return WORDS.findall(text)


def matches(text, rules, limit=8):
    issues = []
    for rule, title, tip in rules:
        for match in rule.finditer(text):
            issues.append({"quote": match.group(), "title": title, "tip": tip, "index": match.start()})
    return sorted(issues, key=lambda issue: issue["index"])[:limit]


def essay(data):
    text = data["answer"].strip()
    prompt = data["prompt"].strip()
    task = data["task"]
    minimum = 250 if task == "task-2" else 150
    paragraphs = [block.strip() for block in re.split(r"\n\s*\n", text) if block.strip()]
    sentences = [sentence.strip() for sentence in re.split(r"(?<=[.!?])\s+|\n+", text) if sentence.strip()]
    all_words = words(text)
    lengths = [len(words(sentence)) for sentence in sentences]
    keywords = sorted({w.lower() for w in words(prompt) if len(w) > 4 and w.lower() not in STOP})
    vocabulary = Counter(word.lower() for word in all_words)
    linked = [word for word in keywords if vocabulary[word]]
    repetitions = [{"word": word, "count": count} for word, count in vocabulary.most_common()
                   if count >= 4 and len(word) >= 5 and word not in STOP][:5]
    issues = matches(text, LANGUAGE_RULES)
    longest_index = max(range(len(sentences)), key=lambda i: lengths[i], default=0)
    if sentences and lengths[longest_index] >= 35:
        issues.append({"title": "Uzun gap", "quote": sentences[longest_index][:220],
                       "tip": "Asosiy da’vo va misolni alohida gaplarga ajratib ko‘ring.",
                       "index": text.find(sentences[longest_index])})
    connector_counts = Counter(match.group().lower() for match in TRANSITIONS.finditer(text))
    beginning = sentences[0][:180] if sentences else ""
    role = "Task Response" if task == "task-2" else "Task Achievement"
    task_tips = {
        "task-2": ["Savoldagi har bir talabga javob bering.", "Pozitsiyangizni aniq ayting va asosiy fikrni sabab hamda misol bilan rivojlantiring."],
        "academic-1": ["Umumiy tendensiyalarni bitta overview’da bayon qiling.", "Eng muhim farqlarni manbadagi sonlar bilan solishtiring."],
        "general-1": ["Xatning maqsadini boshida ayting va barcha bullet pointlarga javob bering.", "Kimga yozayotganingizga qarab rasmiy yoki norasmiy uslubni tanlang."],
    }
    criteria = [
        {"id": "task", "title": role, "signal": f"{len(all_words)}/{minimum} so‘z · {len(linked)} ta mavzu kalit so‘zi uchradi",
         "evidence": beginning, "tips": task_tips[task]},
        {"id": "coherence", "title": "Coherence & Cohesion",
         "signal": f"{len(paragraphs)} paragraf · {sum(connector_counts.values())} ta bog‘lovchi ibora",
         "evidence": ", ".join(connector_counts.keys()) or "",
         "tips": ["Har bir paragrafga bitta asosiy fikr bering.", "Bog‘lovchilar sabab, qarama-qarshilik yoki misolni aniq bildirayotganini tekshiring."]},
        {"id": "lexical", "title": "Lexical Resource",
         "signal": f"{len(vocabulary)} xil so‘z · {len(repetitions)} ta ko‘p takrorlangan mazmunli so‘z",
         "evidence": ", ".join(f"{entry['word']} ×{entry['count']}" for entry in repetitions),
         "tips": ["Takrorni faqat maqbul sinonim bor joyda almashtiring.", "Bir xil mavzuga oid tabiiy so‘z birikmalaridan foydalaning."]},
        {"id": "grammar", "title": "Grammatical Range & Accuracy",
         "signal": f"{len(sentences)} gap · qayta tekshiriladigan {len(issues)} joy",
         "evidence": issues[0]["quote"] if issues else "",
         "tips": ["Ega va fe’l mosligini tekshiring.", "Murakkab gaplarda asosiy fikr va ergash gap munosabatini aniq saqlang."]},
    ]
    return {"words": len(all_words), "minimum": minimum, "paragraphs": len(paragraphs), "sentences": len(sentences),
            "averageWords": round(sum(lengths) / len(lengths), 1) if lengths else 0, "criteria": criteria, "issues": issues,
            "gaps": max(0, minimum - len(all_words)), "keywords": linked[:10],
            "nextStep": ("Bir asosiy fikrga sabab va aniq misol qo‘shing." if len(all_words) < minimum
                         else "Har bir mezondagi izohni ko‘rib, bitta paragrafni qayta yozing.")}


PROMPTS = {
    "work": ["What part of your work or studies do you look forward to most?", "Describe a skill you learned outside a classroom. Say how you learned it, who helped you and why it matters now.", "What should employers do to help people keep learning throughout their careers?"],
    "city": ["What do you like most about the area where you live?", "Describe a public place you enjoy visiting. Say where it is, when you go there and how it benefits people.", "How can cities balance new housing with the need for public spaces?"],
    "technology": ["What technology do you use most often in your everyday life?", "Describe a piece of technology that changed a habit of yours. Say how you started using it and explain whether the change was positive.", "How can societies benefit from automation while protecting people whose jobs might change?"],
    "environment": ["What small things do people in your area do to reduce waste?", "Describe an environmental project you know about. Say who runs it, what it achieves and what could make it more effective.", "Should governments focus on changing individual habits or regulating large companies?"],
    "culture": ["Which tradition in your community do you enjoy most?", "Describe a traditional event you attended. Say when it took place, what people did and what you learned.", "What makes a tradition survive when a society changes quickly?"],
    "travel": ["Do you usually plan your journeys in detail?", "Describe a journey that changed your opinion of a place. Say where you went, what surprised you and why.", "What can well-known tourist destinations do to balance residents' needs and visitor expectations?"],
}
FOLLOW_UP = {
    "work": ["How has that changed since you first started?", "Who might benefit most from that approach?", "How might this be different for people entering work in ten years?"],
    "city": ["How is your experience different from that of other residents?", "What would you improve first, and why?", "Who would have to work together to make that change happen?"],
    "technology": ["What was difficult about getting used to it?", "What disadvantages might someone else point out?", "How should this be handled in places with limited internet access?"],
    "environment": ["Can you give a specific example from your area?", "What could prevent people from taking that action?", "How would you measure whether that policy was working?"],
    "culture": ["How do younger people take part in it?", "What causes people to disagree about it?", "What might be lost if that practice disappeared?"],
    "travel": ["How would you describe that experience to a first-time visitor?", "What should visitors learn before they go?", "What trade-off would local residents have to accept?"],
}


def speaking(data):
    topic, part, turn = data["topic"], data["part"], data["round"]
    answer = data["answer"].strip()
    if turn == 0:
        return {"question": PROMPTS[topic][part - 1], "feedback": None, "finished": False}
    length = len(words(answer))
    example = bool(re.search(r"\b(for example|for instance|such as|last year|when I|one time)\b", answer, re.I))
    reason = bool(re.search(r"\b(because|since|so that|the reason|which means|therefore)\b", answer, re.I))
    quote = re.split(r"(?<=[.!?])\s+", answer)[0][:140]
    issues = matches(answer, LANGUAGE_RULES[:-1], 2)
    minimum = {1: 20, 2: 90, 3: 35}[part]
    ended = turn >= (3 if part == 2 else 5)
    if length < minimum:
        tip = "Fikringizni sabab va bitta aniq misol bilan kengaytiring."
        question = "Could you explain why, and give a specific example?"
    elif not example and not reason:
        tip = "Asosiy fikrga nima sabab bo‘lganini yoki bir real misolni qo‘shing."
        question = "Can you give one example from your own experience?"
    else:
        tip = "Javobingizni boshqa qarash yoki oqibat bilan kengaytirib ko‘ring."
        question = FOLLOW_UP[topic][(turn - 1) % 3]
    return {"question": "Thank you. That is the end of this speaking practice." if ended else question,
            "finished": ended, "feedback": {"words": length, "reason": reason, "example": example,
                                           "quote": quote, "tip": tip, "issues": issues}}


if __name__ == "__main__":
    request = json.load(sys.stdin)
    print(json.dumps(essay(request) if request["action"] == "essay" else speaking(request), ensure_ascii=False))
