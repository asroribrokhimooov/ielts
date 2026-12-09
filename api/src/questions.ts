type Entry = [string, string[], number, string];

const bank: Record<string, Entry[]> = {
  Tenses: [
    ["I ___ my keys yesterday.", ["lose", "have lost", "lost", "had lost"], 2, "Yesterday aniq o‘tgan vaqtni bildiradi. Past Simple ishlatiladi."],
    ["She ___ at this company since 2021.", ["works", "has worked", "worked", "is working"], 1, "Since bilan hozirgacha davom etgan holat uchun Present Perfect ishlatiladi."],
    ["By the time we arrived, the film ___.", ["had started", "starts", "has started", "is starting"], 0, "Film boshqa o‘tgan hodisadan oldin boshlangan: Past Perfect."],
    ["Listen! Someone ___ at the door.", ["knocked", "has knocked yesterday", "knock", "is knocking"], 3, "Ayni vaqtda bo‘layotgan hodisa Present Continuous bilan ifodalanadi."],
    ["At this time tomorrow, we ___ to Samarkand.", ["travelled", "are travelled", "will be travelling", "had travelled"], 2, "Kelajakdagi ma’lum vaqtda davom etayotgan harakat Future Continuous bilan ifodalanadi."],
    ["She usually ___ the bus to school.", ["take", "takes", "taking", "have taken"], 1, "Muntazam harakat uchun Present Simple va she bilan -s ishlatiladi."],
  ],
  Articles: [
    ["She is ___ engineer.", ["a", "the", "no article", "an"], 3, "Engineer unli tovush bilan boshlanadi, shuning uchun an ishlatiladi."],
    ["I bought a coat. ___ coat is blue.", ["A", "An", "The", "No article"], 2, "Palto oldin tilga olingan, shuning uchun the ishlatiladi."],
    ["___ water is essential for life.", ["No article", "A", "An", "The"], 0, "Sanalmas ot umumiy ma’noda kelganda artikl tushiriladi."],
    ["We waited for ___ hour.", ["a", "an", "the", "no article"], 1, "Hour so‘zidagi h talaffuz qilinmaydi. Artiklda tovushga qaraladi."],
    ["They climbed ___ highest mountain in the area.", ["a", "an", "the", "no article"], 2, "Orttirma daraja bilan odatda the ishlatiladi."],
    ["My brother studies at ___ university in Boston.", ["an", "no article", "some", "a"], 3, "University /y/ undosh tovushi bilan boshlanadi, shuning uchun a ishlatiladi."],
  ],
  Prepositions: [
    ["The class starts ___ 9 a.m.", ["on", "in", "at", "for"], 2, "Soat oldidan at ishlatiladi."],
    ["She is interested ___ history.", ["on", "in", "at", "by"], 1, "Interested in birikmasi ishlatiladi."],
    ["Success depends ___ how consistently you practise.", ["of", "at", "with", "on"], 3, "Depend on turg‘un birikma."],
    ["We arrived ___ the airport just before noon.", ["at", "on", "for", "to"], 0, "Arrive at aniq joyga yetib kelishni bildiradi."],
    ["Please submit your essay ___ Friday at the latest.", ["during", "since", "by", "from"], 2, "By ishni tugatishning oxirgi muddatini bildiradi."],
    ["The teacher congratulated her ___ winning the contest.", ["on", "in", "with", "to"], 0, "Congratulate someone on doing something shakli ishlatiladi."],
  ],
  Conditionals: [
    ["If it rains, we ___ at home.", ["would stayed", "will stay", "stayed", "had stayed"], 1, "Real kelajak sharti: if + Present Simple, will + fe’l."],
    ["If I had more time, I ___ another language.", ["learned", "will learn", "would learn", "had learned"], 2, "Faraziy hozirgi holat: if + Past Simple, would + fe’l."],
    ["If you heat ice, it ___.", ["melts", "would melt yesterday", "had melted", "melt"], 0, "Umumiy qonuniyatda har ikki qism Present Simple shaklida keladi."],
    ["If we had left earlier, we ___ the train.", ["will catch", "would catch yesterday", "catch", "would have caught"], 3, "O‘tgan zamondagi amalga oshmagan shartda would have + past participle ishlatiladi."],
    ["Unless you hurry, you ___ the bus.", ["had missed", "will miss", "would have missed", "missed"], 1, "Unless if not ma’nosini beradi. Real kelajak natijasi will bilan keladi."],
    ["If I were in your position, I ___ to the tutor.", ["talked", "have talked", "would talk", "am talking"], 2, "If I were faraziy holat. Natija would + fe’l bilan ifodalanadi."],
  ],
  "Sentence structure": [
    ["Choose the correct question.", ["Where you do live?", "Where live you?", "Where you live?", "Where do you live?"], 3, "Present Simple savolida do egadan oldin keladi."],
    ["The letter ___ yesterday.", ["was sent", "sent it", "was send", "is sending"], 0, "Past Simple majhul nisbat: was/were + past participle."],
    ["Could you tell me ___?", ["where is the station", "where the station is", "where does the station", "is where the station"], 1, "Bilvosita savolda ega fe’ldan oldin keladi."],
    ["The woman ___ teaches us is from Canada.", ["which", "whose", "who", "where"], 2, "Who insonga ishora qilib aniqlovchi gapni boshlaydi."],
    ["Not only ___ the exam, but she also got the highest score.", ["she passed", "passed she", "she did pass", "did she pass"], 3, "Gap not only bilan boshlanganda yordamchi fe’l egadan oldin keladi."],
    ["I enjoy ___ English podcasts.", ["listening to", "to listen to", "listen to", "listened to"], 0, "Enjoy dan keyin odatda fe’lning -ing shakli keladi."],
  ],
};

export const questions = Object.entries(bank).flatMap(([topic, entries], group) =>
  entries.map(([prompt, options, answer, explanation], index) => ({
    id: `${group + 1}-${index + 1}`, topic, prompt, options, answer, explanation,
  })),
);
