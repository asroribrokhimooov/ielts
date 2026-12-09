export type QuestionType = "completion" | "multiple-choice" | "true-false" | "headings" | "yes-no" | "matching" | "map";
export type Exercise = {
  id: string; title: string; skill: "listening" | "reading" | "writing" | "speaking";
  module: "academic" | "general" | "both"; source?: string; transcript?: string; audio?: string;
  level?: "core" | "advanced"; collection?: "skills"; mockSlot?: number; audioLines?: [number, string][];
  questions: { id: string; prompt: string; options?: string[]; kind?: QuestionType; answers: string[]; explanation: string }[];
  prompts?: { title: string; text: string; words?: number; minutes?: number }[];
};

type Item = [QuestionType, string, string, string, string[]?];

function reading(id: string, module: "academic" | "general", title: string, source: string, items: Item[]): Exercise {
  return {
    id, module, title, source, skill: "reading", level: "advanced", collection: "skills",
    questions: items.map(([kind, prompt, answer, explanation, options], index) => ({
      id: `${id}-${index + 1}`, kind, prompt, answers: [answer], explanation,
      options: kind === "true-false" ? ["True", "False", "Not Given"] : options,
    })),
  };
}

export const advancedExercises: Exercise[] = [
  reading("rx-academic-water", "academic", "When cities make room for rain",
    `A. Most roads shed rainwater as quickly as possible. The approach keeps individual properties dry during a normal storm, but it sends runoff from several streets into the same network at once. Small wetlands and planted channels offer a different response: they deliberately delay the water before it enters that network.

B. A study compared three basins in the same district. During moderate rain, the planted basins reduced the peak flow to the sewer. They did not capture every litre. In a long storm, once the ground was saturated, the difference between planted and unplanted sites narrowed. Lead researcher Nadia Wells argued that peak flow, rather than the total volume of rain, was the most useful measure for predicting whether a nearby underpass would flood.

C. The team found that the plants' roots were only part of the explanation. Open spaces in the gravel underneath the plants provided a temporary reservoir. Where those spaces had filled with sediment, even healthy-looking vegetation offered little protection. Maintenance crews therefore began measuring sediment depth after each winter.

D. The city originally selected planting sites using a map of available land. After the trial, it prioritised the parts of the network downstream from buildings that had flooded repeatedly. The new proposal also required sharing access with nearby residents, who could otherwise see a public lawn replaced by a basin that served properties several streets away.`,
    [
      ["headings", "Choose the best heading for paragraph B.", "Benefits depend on storm conditions", "Paragraph B compares moderate rain with prolonged storms.", ["A case for total rainfall", "Benefits depend on storm conditions", "Public ownership of private land", "Roots at the centre of the study"]],
      ["true-false", "The planted basins captured all the rainwater that reached them.", "False", "Paragraph B explicitly says they did not capture every litre."],
      ["true-false", "The city compared the construction cost of planted and unplanted basins.", "Not Given", "The passage compares flow and discusses planting locations. It does not report a construction cost comparison."],
      ["completion", "What had filled some of the spaces in the gravel? Write one word.", "sediment", "Paragraph C states that the gaps had filled with sediment."],
      ["multiple-choice", "Which metric did Wells emphasise?", "The highest rate of flow", "Peak flow means the highest rate at which water reaches the sewer.", ["The volume of rain in an entire year", "The area assigned to public lawns", "The highest rate of flow", "The total number of flooded buildings"]],
      ["headings", "Choose the best heading for paragraph D.", "A new way to choose locations", "The city changed its site selection criteria after the trial.", ["A new way to choose locations", "Growing plants inside the sewer", "A return to older drainage maps", "Why plant roots retain water"]],
    ]),
  reading("rx-academic-memory", "academic", "What a museum catalogue leaves out",
    `A. A catalogue of objects from a nineteenth-century printing workshop lists presses, cases of type and a selection of finished books. It lists few handwritten notes. An archivist initially attributed the gap to the workshop's preference for oral instruction. Then a conservator found scraps of instructions folded inside boxes marked as spare parts.

B. The notes describe repairs, exchanges of tools and decisions about type sizes. Some carry a single number written in a margin. Comparison with invoices suggested that these numbers identified presses, not workers. Only one note had a clear date. The researchers did not assign the other pieces to a particular year, since ink colour alone proved too variable.

C. The makers' instructions were eventually digitised alongside the objects with which they were found. A second set of tags describes the task mentioned in each note. Visitors can therefore move from a handwritten instruction to an image of a tool and then to a book produced using that tool. The catalogue retains uncertainty labels where links between a note and a specific machine remain tentative.

D. The updated catalogue has prompted a request to inspect holdings in two smaller museums. Researchers hope that these materials will reveal whether the same notation was used outside the workshop. Their immediate conclusion is more modest: the absence of a record in a catalogue can reflect earlier collection decisions as well as the original habits of the people being studied.`,
    [
      ["true-false", "The archivist first assumed instructions had mainly been spoken.", "True", "Paragraph A says the archivist attributed the gap to a preference for oral instruction."],
      ["true-false", "Every handwritten note carried a clear date.", "False", "Paragraph B reports exactly one clearly dated note."],
      ["true-false", "The two smaller museums charged for access to their collections.", "Not Given", "Paragraph D mentions the museums. It gives no information about access fees."],
      ["completion", "What evidence was used to interpret the numbers? Write one word.", "invoices", "The researchers compared the notes with invoices."],
      ["headings", "Choose the best heading for paragraph C.", "Links across the digital collection", "Paragraph C explains how the catalogue connects instructions, tools and books.", ["The cost of smaller workshops", "An argument over ink colours", "Links across the digital collection", "The role of written dates"]],
      ["multiple-choice", "What is the central conclusion?", "Catalogue gaps can come from earlier collecting choices", "Paragraph D distinguishes the original makers' habits from the decisions of collectors.", ["Catalogues always represent what workers thought was important", "A repair manual was used by all nineteenth-century presses", "Catalogue gaps can come from earlier collecting choices", "Handwritten records provide a complete history"]],
    ]),
  reading("rx-general-bike", "general", "Workplace cycle scheme",
    `A. Staff can borrow a bicycle for up to seven days. The cycle store operates from 8 am to 6 pm on weekdays. A bike booked on Friday can be returned the next working day, provided the seven-day period has not expired. Requests to extend a loan must be sent before noon on the last working day of the loan.

B. An induction is mandatory on a first loan. It includes the location of the lights, a demonstration of the lock and a quick adjustment of the seat. Anyone who borrowed a bike in the previous twelve months can collect one without a new induction. A helmet is supplied on request, free of charge.

C. If a bicycle develops a fault during a loan, stop using it and contact the cycle coordinator. The organisation will arrange collection within the city boundary. Staff who travel beyond the boundary are responsible for bringing the bike back, unless the coordinator has agreed otherwise in writing.

D. All bikes must be returned with their lights and lock. A missing lock must be reported as soon as possible, even if the employee intends to replace it. The first late return in a calendar year will normally result in a warning. A second late return can suspend access to the scheme for a month.`,
    [
      ["completion", "Before what time must you ask to extend a loan? Write one word.", "noon", "Paragraph A gives noon as the extension deadline."],
      ["true-false", "A first-time borrower must attend an induction.", "True", "Paragraph B says the induction is mandatory on a first loan."],
      ["true-false", "Staff are charged to borrow a helmet.", "False", "Helmets are supplied free of charge on request."],
      ["true-false", "The scheme offers electric bicycles.", "Not Given", "The notice never specifies what type of bicycle is available."],
      ["multiple-choice", "What should you do immediately after discovering a fault?", "Stop riding and contact the coordinator", "Paragraph C tells the borrower to stop using the bike and contact the cycle coordinator.", ["Replace the lock before reporting it", "Book another bike through reception", "Ride the bicycle back immediately", "Stop riding and contact the coordinator"]],
      ["headings", "Choose the best heading for paragraph D.", "Returns and late penalties", "Paragraph D lists returned equipment requirements and penalties.", ["Returns and late penalties", "First-time appointments", "Optional clothing", "Repairs outside the city"]],
    ]),
  reading("rx-general-event", "general", "A short guide for event stewards",
    `A. Arrive at the west gate twenty minutes before the time printed on your rota. A supervisor will issue a radio and explain your assigned zone. The equipment should stay with you throughout the shift. A spare battery can be collected from the information desk.

B. Stewards may answer questions about directions and help visitors reach the correct queue. Do not take payments, even where a visitor has the correct amount. All payments must go through the ticket office. Visitors who need to leave and return should receive a stamp at the exit.

C. If a chair or other piece of furniture blocks a marked route, radio the supervisor and wait for support. Large items require two people to move. The site's emergency assembly point is the field beyond the west gate, marked by a blue sign. Full details are provided at the briefing.

D. Your relief steward should arrive five minutes before the end of the shift. If nobody arrives, stay in position and call the supervisor. Return your radio to the desk after leaving your zone. Lost property is stored for fourteen days before it is sent to the council office.`,
    [
      ["completion", "What piece of equipment is issued at the briefing? Write one word.", "radio", "Paragraph A says the supervisor will issue a radio."],
      ["true-false", "A steward may accept payment from a visitor who has exact change.", "False", "Paragraph B says even exact payments go through the ticket office."],
      ["true-false", "The council charges a collection fee for lost property.", "Not Given", "Paragraph D describes storage and transfer without mentioning fees."],
      ["headings", "Choose the best heading for paragraph C.", "Keeping routes clear and responding to hazards", "Paragraph C covers blocked routes and the emergency assembly point.", ["Collecting payment and checking tickets", "Keeping routes clear and responding to hazards", "Rules for replacement staff", "Introducing the briefing team"]],
      ["multiple-choice", "What should a steward do if their replacement is late?", "Remain in the zone and contact the supervisor", "Paragraph D tells stewards to stay where they are and call the supervisor.", ["Return all equipment and leave", "Close the gate until they arrive", "Remain in the zone and contact the supervisor", "Ask a visitor to watch the zone"]],
      ["completion", "How many days is lost property held? Write the number as a word.", "fourteen", "Paragraph D specifies fourteen days."],
    ]),
  ...(["academic", "general"] as const).map((module): Exercise => ({
    id: `wx-${module}-policy`, title: "Transport policy and public value", skill: "writing", module, level: "advanced", collection: "skills", questions: [],
    prompts: [
      { title: "Task 1", words: 150, minutes: 20, text: module === "academic"
        ? "The table shows commuting shares in a coastal city. Summarise the main features and make comparisons where relevant.\n\nMode | 2012 | 2018 | 2024\nCar | 55% | 49% | 39%\nBus | 22% | 25% | 27%\nRail | 10% | 13% | 17%\nWalking/cycling | 13% | 13% | 17%"
        : "Your local bus service changed its timetable. Write to the transport operator. Describe the main change, explain how it affects two groups of passengers, and suggest a practical solution." },
      { title: "Task 2", words: 250, minutes: 40, text: "Some governments are considering charges for drivers who enter crowded city centres. To what extent should these charges be used, and how should the revenue be spent? Support your position with reasons and examples." },
    ],
  })),
  { id: "sx-decisions", title: "Expert advice and public decisions", skill: "speaking", module: "both", level: "advanced", collection: "skills", questions: [], prompts: [
    { title: "Part 1", text: "When did you last ask for advice? Is there a kind of advice that you prefer to find for yourself?" },
    { title: "Part 2", text: "Describe a situation in which advice changed your mind. Explain your original view, what the person told you, and how you checked whether the advice was useful." },
    { title: "Part 3", text: "When should governments follow expert advice even if it is unpopular? How could they explain uncertainty to the public without losing trust?" },
  ] },
];
