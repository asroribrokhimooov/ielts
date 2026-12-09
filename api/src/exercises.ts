import { readingPapers } from "./reading-papers";
import { listeningPapers } from "./listening-papers";
import { productivePapers } from "./writing-speaking-papers";
import { advancedExercises, type Exercise } from "./advanced-content";

/** Original study packs. Fact labels are notes on the accompanying audio or passage. */
type Fact = [label: string, answer: string, sentence: string];
type Pack = { title: string; lead: string; facts: Fact[] };
const listening: Pack[] = [
  { title: "Booking the community workshop", lead: "A coordinator leaves a message for participants in a practical workshop at a community centre.", facts: [
    ["Workshop day", "Saturday", "The workshop takes place on Saturday, as Sunday is reserved for a private event."],
    ["Start time", "9:30", "The first activity will begin at nine thirty in the morning."],
    ["Room number", "12", "Go straight to room twelve, which is beside the main stairs."],
    ["Fee in pounds", "18", "The total fee is eighteen pounds per person; all tools are included."],
    ["Item to bring", "gloves", "We do ask that you bring your own gloves, even if you are sharing the other materials."],
    ["Lunch location", "garden", "If the weather is dry, lunch will be served in the garden."],
    ["Maximum group size", "16", "We have limited the workshop to sixteen participants."],
    ["Nearest bus stop", "Market Square", "The nearest bus stop is Market Square, three minutes away on foot."],
    ["Deadline for refunds", "Wednesday", "To receive a refund, cancel your place by Wednesday evening."],
    ["Staff contact", "Hannah", "If you need to change any details, ask for Hannah at reception."],
  ]},
  { title: "The coastal reserve", lead: "A guide introduces a nature reserve before a group walk.", facts: [
    ["Wooden bridge colour", "green", "The group will cross the green wooden bridge, not the concrete one."],
    ["Main route length in kilometres", "4", "The main route is four kilometres from the gate and back again."],
    ["Month the island closes", "May", "Access to the island is suspended in May while birds are nesting."],
    ["Animals visible near the rocks", "seals", "On a clear day you can see seals resting by the rocks."],
    ["Material used for new signs", "oak", "The new signs are made of oak, which weathers well."],
    ["Alternative path", "Cedar Trail", "If the coastal section is flooded, follow Cedar Trail instead."],
    ["Meeting point at the end", "café", "At the end of the walk, everybody should meet outside the café."],
    ["Cost of the map in pounds", "2", "The paper map costs two pounds, but the digital version is free."],
    ["Equipment available to borrow", "binoculars", "You can borrow binoculars from the visitor centre."],
    ["Last entry time", "4:15", "For independent visitors, the last entry is at four fifteen."],
  ]},
  { title: "Planning a research poster", lead: "A tutor explains how students should prepare a shared poster for a science course.", facts: [
    ["Submission day", "Thursday", "Upload the completed poster on Thursday before the start of our seminar."],
    ["Number of source studies", "3", "The introduction should refer to three published studies."],
    ["Required file format", "PDF", "You should submit the poster as a P D F, even if you make it in another program."],
    ["Preferred graph type", "scatter plot", "Use a scatter plot to compare the two measurements."],
    ["Location of raw data", "appendix", "Put the raw data in a separate appendix so the poster stays readable."],
    ["Presentation length in minutes", "6", "Each group will have six minutes to present its poster."],
    ["Skill assessed first", "clarity", "Clarity is the first thing we assess when we look at the design."],
    ["Person who supplies equipment", "Maya", "Please contact Maya if you need to borrow any equipment."],
    ["Final review location", "library", "The last review session will be held in the library."],
    ["Recommended background colour", "white", "Choose a white background for the main display area."],
  ]},
  { title: "A lecture on urban shade", lead: "A researcher describes a simple field study of outdoor temperatures.", facts: [
    ["Season studied", "summer", "The team chose summer for the fieldwork because heat exposure was at its highest."],
    ["Town used for the study", "Ashford", "They carried out the entire study in Ashford."],
    ["Number of school sites", "5", "The researchers tested five school sites rather than twelve street locations."],
    ["Height of sensors in metres", "1.5", "Each sensor was placed one point five metres above the pavement."],
    ["Species with greatest effect", "plane tree", "Of the species tested, the plane tree produced the largest cooling effect."],
    ["Time of strongest cooling", "afternoon", "The strongest cooling effect was found in the afternoon."],
    ["Material that stayed hottest", "asphalt", "Of the outdoor materials, asphalt stayed hottest after direct sunlight had gone."],
    ["Factor excluded from analysis", "wind", "Wind was excluded from the final analysis because too many records were incomplete."],
    ["Tool used by students", "diary", "The students recorded how they felt in a daily diary."],
    ["Suggested colour for shelters", "cream", "The researchers recommended that new shelters use a cream roof."],
  ]},
  { title: "Hiring a bicycle at the station", lead: "An employee explains the terms of a bicycle rental.", facts: [
    ["Pickup point", "west entrance", "Collect the bicycle from the west entrance, opposite the taxi rank."],
    ["Deposit in pounds", "25", "In addition to the fee, we take a twenty-five pound deposit."],
    ["Free accessory", "helmet", "A helmet is included free of charge with every bicycle."],
    ["Opening time", "8:45", "The rental office opens at eight forty-five most mornings."],
    ["Trail recommended to beginners", "River Loop", "We normally recommend River Loop for beginners."],
    ["Document required", "passport", "Bring a passport so we can confirm your identity."],
    ["Last return day", "Monday", "If you rent over the weekend, you may keep the bike until Monday."],
    ["Replacement lock colour", "red", "Ask for the red lock if the one on your bike does not open."],
    ["Staff contact", "George", "The mechanic on duty is called George."],
    ["Time included in basic price in hours", "3", "The basic hire price includes three hours of use."],
  ]},
  { title: "A museum volunteer briefing", lead: "A volunteer supervisor explains the first morning at a local museum.", facts: [
    ["Meeting location", "courtyard", "On your first day, please meet in the courtyard."],
    ["Number of main galleries", "7", "There are seven main galleries open to visitors."],
    ["Volunteer vest colour", "purple", "Pick up a purple vest before your first shift."],
    ["Floor where school groups start", "ground", "School groups begin on the ground floor."],
    ["Item available at reception", "headphones", "Visitors can collect headphones at reception."],
    ["Lunch break length in minutes", "35", "Your lunch break will last thirty-five minutes."],
    ["Day the museum closes", "Tuesday", "The museum is closed to the public every Tuesday."],
    ["Place to report accidents", "office", "Report any accident in the central office."],
    ["Temporary exhibition subject", "glass", "The temporary exhibition this month focuses on glass."],
    ["Name of first trainer", "Oliver", "Your first trainer will be Oliver."],
  ]},
  { title: "An ingredient survey", lead: "Two students plan a survey on food labels. A member of the group summarises their choices.", facts: [
    ["Target participants", "parents", "We will recruit parents because they are responsible for most household shopping."],
    ["Number of survey questions", "12", "The survey will have twelve questions in total."],
    ["Pilot session day", "Monday", "Let's run the pilot session on Monday before lectures."],
    ["Location for interviews", "canteen", "The canteen is the best place to conduct most of the interviews."],
    ["Label detail selected", "sugar", "We decided to focus on sugar information rather than calorie totals."],
    ["Reward for participation", "voucher", "Participants will receive a voucher after the session."],
    ["Who drafts charts", "Nina", "Nina will prepare the first version of the charts."],
    ["Recording format", "audio", "We will record audio, since capturing video would be intrusive."],
    ["Reading level of question text", "intermediate", "Keep the reading level intermediate to avoid complex wording."],
    ["Month of final submission", "June", "The final survey report is due in June."],
  ]},
  { title: "How salt changes lakes", lead: "A lecturer presents a study on seasonal changes in freshwater.", facts: [
    ["Sample lake", "Lake Willow", "The main site for the study was Lake Willow."],
    ["Month of first sample", "February", "We took the first set of samples in February."],
    ["Number of sampling points", "9", "In total, samples came from nine separate points."],
    ["Depth in metres", "2", "For this comparison we only used water collected at two metres."],
    ["Main source of salt", "roads", "The main source of additional salt was the nearby roads."],
    ["Most affected species group", "insects", "Of the species recorded, insects showed the most immediate change."],
    ["Control material", "sand", "In the laboratory, sand was used as the control material."],
    ["Main weather factor", "rain", "After adjusting for the season, rain had the largest short-term effect."],
    ["Measurement units", "milligrams", "The final report gives salt concentrations in milligrams per litre."],
    ["Next research location", "reservoir", "The next study will look at a reservoir rather than a natural lake."],
  ]},
];

const academicTopics = [
  ["Floating wetlands", "The trial tests whether small floating islands can improve water quality in an urban reservoir.", ["reed", "nitrate", "harbour", "spring", "survey", "insects", "roots", "cork", "oxygen", "shade", "storms", "maintenance", "meadow", "autumn"]],
  ["The return of night trains", "Transport researchers compared the economics and passenger experience of two overnight rail services.", ["Vienna", "weekends", "cabins", "railway", "booking", "telephone", "Belgium", "demand", "noise", "linen", "stations", "electricity", "staff", "December"]],
  ["Cooling the library", "A university examined how passive design affects comfort in its library during peak summer heat.", ["limestone", "roof", "temperature", "courtyard", "July", "windows", "fans", "lobby", "humidity", "greenhouse", "budget", "solar", "staff", "October"]],
  ["Underwater sound maps", "Marine scientists used underwater sound to trace changes in activity at a sheltered bay.", ["dolphins", "recorder", "channel", "spring", "hourly", "engine", "copper", "tides", "weather", "boats", "storage", "microphone", "harbour", "winter"]],
  ["Repairing historic brick", "Conservation specialists assessed the durability of several repair methods on a group of nineteenth-century buildings.", ["lime", "cracks", "school", "June", "monthly", "moss", "kiln", "moisture", "wind", "tiles", "cost", "photography", "warehouse", "January"]],
  ["Pollinators in city parks", "Ecologists compared urban planting projects to identify which interventions help wild pollinators.", ["lavender", "bees", "park", "April", "weekly", "butterflies", "pollen", "hedges", "midday", "water", "pesticides", "nets", "allotments", "August"]],
] as const;

const generalTopics = [
  ["Joining a neighbourhood repair café", "A welcome notice for new volunteers explains how to take part in the service.", ["Saturday", "entrance", "reception", "free", "April", "gloves", "bicycles", "certificates", "email", "twelve", "supervisor", "training", "cupboard", "café"]],
  ["Booking rooms at a sports club", "The club provides instructions for members who want to use its indoor facilities.", ["Monday", "locker", "office", "deposit", "September", "towels", "badminton", "members", "phone", "six", "manager", "cancellation", "desk", "gym"]],
  ["Induction at a distribution centre", "A handout explains how employees should prepare for their first week.", ["Tuesday", "gate", "canteen", "paid", "June", "boots", "parcels", "badges", "portal", "eight", "trainer", "lift", "clock", "warehouse"]],
  ["Using a community library", "This notice explains the available facilities and terms of membership.", ["Friday", "ramp", "desk", "free", "March", "card", "magazines", "visitors", "online", "four", "librarian", "printing", "printer", "reading room"]],
  ["Hiring equipment for an event", "An information sheet describes how customers can collect and return event equipment.", ["Sunday", "car park", "office", "deposit", "August", "straps", "tables", "receipts", "email", "two", "caretaker", "repair", "shelf", "hall"]],
  ["Working in a visitor centre", "A short policy guide covers shift arrangements and visitor support.", ["Wednesday", "side door", "reception", "paid", "October", "vest", "brochures", "tickets", "phone", "ten", "coordinator", "training", "locker", "museum"]],
] as const;

const academicNotes = [
  ["Main subject or resource", "The pilot was centred on {x} and deliberately excluded a second type of trial."],
  ["First condition examined", "During the initial assessment, the team focused on {x}."],
  ["Location associated with the first record", "The earliest record was linked with {x}."],
  ["Start of the baseline period", "The baseline period began in {x}."],
  ["Method or frequency of the initial check", "The first protocol specified {x} for its routine check."],
  ["Detail noted in observations", "Of the secondary observations, {x} drew particular attention."],
  ["Detail linked to the control group", "The team documented {x} separately for the control group."],
  ["Detail that required follow-up", "After the first trial, the researchers requested additional work on {x}."],
  ["Factor considered during analysis", "One factor that the final analysis considered was {x}."],
  ["Item introduced after the trial", "The team introduced {x} after the pilot period."],
  ["Issue flagged by the review panel", "The review panel put particular emphasis on {x}."],
  ["Detail in the revised protocol", "A revised protocol now makes explicit reference to {x}."],
  ["Setting proposed for follow-up", "For the follow-up, the authors put forward {x} as a possible setting."],
  ["Publication month", "The full results are due to be published in {x}."],
] as const;

const generalNotes = [
  ["Day the scheme starts", "The new schedule starts on {x}."],
  ["Access point mentioned", "On your first visit, please use the access point marked {x}."],
  ["First place to ask for help", "If you need help, go to the {x} before you start."],
  ["Payment arrangement", "In the booking system, the payment option you should select is labelled {x}."],
  ["Month when the timetable is reviewed", "The timetable will next be reviewed in {x}."],
  ["Required item", "Your checklist lists {x} as a required item."],
  ["Priority topic", "The noticeboard currently has an information section headed {x}."],
  ["What the second notice covers", "A second notice provides information about {x}."],
  ["Way to notify staff in advance", "If your plans change, notify the team by {x}."],
  ["Number of spaces in the briefing", "The briefing can accommodate {x} people at a time."],
  ["Person in charge of the final check", "The final check is the responsibility of the {x}."],
  ["Topic added to the handbook", "The updated handbook adds a section on {x}."],
  ["Storage location mentioned", "Spare supplies are kept in the {x}."],
  ["Next venue", "The next session will take place in the {x}."],
] as const;

function toReading(topics: typeof academicTopics | typeof generalTopics, module: "academic" | "general"): Exercise[] {
  const notes = module === "academic" ? academicNotes : generalNotes;
  return topics.map(([title, lead, values], index) => {
    const id = `r-${module}-${index + 1}`;
    const count = index % 3 === 2 ? 14 : 13;
    const facts = values.slice(0, count).map((answer, i) => {
      const [label, text] = notes[i];
      return { label, answer, sentence: text.replace("{x}", answer) };
    });
    const groups = [facts.slice(0, 4), facts.slice(4, 9), facts.slice(9)];
    const source = lead + "\n\n" + groups.map((group) => group.map((fact) => fact.sentence).join(" ")).join("\n\n");
    return {
      id, title, skill: "reading", module, source, mockSlot: index % 3,
      questions: facts.map(({ label, answer, sentence }, q) => {
        const options = q % 3 === 0 ? [answer, ...topics.filter((_, i) => i !== index).map((topic) => topic[2][q]).filter((value, i, list) => value !== answer && list.indexOf(value) === i).slice(0, 3)] : undefined;
        const rotated = options ? options.slice(q % options.length).concat(options.slice(0, q % options.length)) : undefined;
        return { id: `${id}-${q + 1}`, prompt: label, answers: [answer], options: rotated, explanation: sentence };
      }),
    };
  });
}

const writingTopics = [
  ["Remote work", "Some people believe most employees should be allowed to work from home. Others argue that working in an office is essential. Discuss both views and give your opinion."],
  ["Public transport", "Some cities offer free public transport to reduce road traffic. To what extent do you agree or disagree that this is the best approach?"],
  ["Repair and reuse", "Many people replace broken household items rather than repair them. Why does this happen, and what could encourage more repairs?"],
  ["Urban trees", "Governments should devote more urban land to trees and public gardens, even when housing is urgently needed. To what extent do you agree or disagree?"],
] as const;

const speakingTopics = [
  ["Learning a skill", "Describe a useful skill you learned outside school. Say what it was, who helped you learn it, and explain how you use it.", "Should governments pay for adults to learn new skills?"],
  ["A quiet public place", "Describe a public place where you can relax. Say where it is, what you do there and why it is useful.", "How can growing cities protect places for people to relax?"],
  ["Making a decision", "Describe an important decision you took with someone else. Explain the options and how you reached a decision.", "Why do groups sometimes make better decisions than individuals?"],
  ["An object you repaired", "Describe something you or someone you know repaired. Say what broke, how it was repaired and how you felt.", "Should companies be required to make spare parts available?"],
] as const;

const numericAliases: Record<string, string[]> = {
  "2": ["two"], "3": ["three"], "4": ["four"], "5": ["five"], "7": ["seven"], "9": ["nine"], "12": ["twelve"], "16": ["sixteen"], "18": ["eighteen"], "25": ["twenty five", "twenty-five"], "35": ["thirty five", "thirty-five"],
  "9:30": ["9.30", "09:30", "nine thirty"], "4:15": ["4.15", "04:15", "four fifteen"], "8:45": ["8.45", "08:45", "eight forty-five"], "1.5": ["one point five"],
  "café": ["cafe"], "twelve": ["12"], "six": ["6"], "eight": ["8"], "four": ["4"], "two": ["2"], "ten": ["10"],
};

export const exercises: Exercise[] = [
  ...listeningPapers,
  ...readingPapers,
  ...productivePapers,
  ...listening.map(({ title, lead, facts }, i): Exercise => {
    const id = `l-${i + 1}`;
    return { id, title, skill: "listening", module: "both", mockSlot: i % 4, level: i % 4 >= 2 ? "advanced" : "core", source: lead, audio: `/listening/${id}.mp3`,
      transcript: facts.map((fact) => fact[2]).join(" "),
      questions: facts.map(([label, answer, explanation], q) => ({
        id: `${id}-${q + 1}`, prompt: label, answers: [answer, ...numericAliases[answer] ?? []], explanation,
      })),
    };
  }),
  ...toReading(academicTopics, "academic"),
  ...toReading(generalTopics, "general"),
  ...(["academic", "general"] as const).flatMap((module) => writingTopics.map(([title, text], index): Exercise => ({
    id: `w-${module}-${index + 1}`, title, skill: "writing", module, questions: [],
    prompts: [
      { title: "Task 1", minutes: 20, words: 150, text: module === "academic"
        ? `The table shows the percentage of commuters cycling to work in three cities in ${2010 + index} and ${2020 + index}. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nCity | First year | Second year\nAshford | ${12 + index}% | ${24 + index}%\nBrookfield | ${20 + index}% | ${27 + index}%\nClifton | ${18 + index}% | ${15 + index}%`
        : `You recently attended a workshop on ${title.toLowerCase()}. Write a letter to the organiser. Explain why you attended, describe one part that helped you and suggest an improvement.` },
      { title: "Task 2", minutes: 40, words: 250, text },
    ],
  }))),
  ...advancedExercises,
  ...speakingTopics.map(([title, cue, followUp], index): Exercise => ({
    id: `s-${index + 1}`, title, skill: "speaking", module: "both", questions: [],
    prompts: [
      { title: "Part 1", text: `Let's talk about ${title.toLowerCase()}. Is this important in your daily life? Has your opinion about it changed over time?` },
      { title: "Part 2", text: cue + " You have one minute to prepare and up to two minutes to speak." },
      { title: "Part 3", text: followUp + " How might this change in the future?" },
    ],
  })),
];
