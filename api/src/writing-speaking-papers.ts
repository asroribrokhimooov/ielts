import type { Exercise } from "./advanced-content";

const writing = [
  {
    title: "Libraries and digital access",
    academic: "The table shows how members of three age groups used a library in 2014 and 2024. Summarise the main features and make comparisons where relevant.\n\nAge | Printed loan 2014 | Printed loan 2024 | Digital loan 2014 | Digital loan 2024\n18–29 | 48% | 32% | 14% | 46%\n30–59 | 53% | 44% | 17% | 39%\n60+ | 61% | 56% | 6% | 24%",
    general: "A library near your home plans to reduce its opening hours. Write to the library manager. Explain when you use the library, describe how the change would affect users, and suggest a different timetable.",
    task2: "Some people think libraries should provide all services online. Others believe buildings and in-person services remain important. Discuss both views and give your opinion.",
  },
  {
    title: "Food waste and household choices",
    academic: "The table shows the average weekly amount of food thrown away by four household groups. Summarise the main features and make comparisons where relevant.\n\nHousehold type | 2016 (kg) | 2024 (kg)\nOne adult | 2.2 | 1.8\nTwo adults | 3.0 | 2.1\nAdults with children | 5.2 | 4.0\nShared adults | 3.6 | 3.8",
    general: "You borrowed equipment to organise a shared meal, but one item was damaged. Write to the owner. Explain what happened, apologise and propose how you will resolve the problem.",
    task2: "A large amount of edible food is thrown away in some countries. Why does this happen? What can households and retailers do to reduce the problem?",
  },
  {
    title: "Training and new jobs",
    academic: "The table shows participation in job training by age and work status. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nGroup | 2015 | 2025\nUnder 30, employed | 26% | 45%\nUnder 30, seeking work | 18% | 38%\n30–49, employed | 28% | 41%\n50+, employed | 12% | 29%",
    general: "You have found a training course relevant to your work. Write to your manager. Describe the course, explain why you want to attend and suggest how your work can be covered.",
    task2: "Some employers value practical experience more than academic qualifications. To what extent do you agree or disagree that experience should be the main factor in recruitment?",
  },
  {
    title: "Reusing rainwater",
    academic: "The stages below show a system that collects rainwater and supplies it for non-drinking uses. Summarise the process and report the main stages.\n\nRoof collection → leaf screen → underground storage → pump → fine filter → garden and toilet supply. If the tank is empty, a separate supply valve opens. Excess water flows from storage into a planted soakaway.",
    general: "You would like your building to install a rainwater tank. Write to the building manager. Explain your idea, describe where a tank could be placed and suggest how residents could take part.",
    task2: "Governments should give priority to improving existing buildings rather than building new ones. To what extent do you agree or disagree?",
  },
  {
    title: "Arts funding",
    academic: "The table shows visitors to four types of cultural venue. Summarise the main features and make comparisons where relevant.\n\nVenue | 2010 (thousands) | 2020 (thousands) | 2025 (thousands)\nLocal museums | 32 | 40 | 53\nCommercial galleries | 15 | 18 | 26\nCommunity theatres | 21 | 31 | 29\nMusic venues | 37 | 42 | 59",
    general: "A friend has invited you to an arts event but you are unable to go. Write to your friend. Thank them, explain why you cannot go and suggest an alternative plan.",
    task2: "Some believe public funds should support artists and musicians; others think public money should be spent on essential services. Discuss both views and give your opinion.",
  },
  {
    title: "The changing town square",
    academic: "The plans below describe a town square before and after redevelopment. Summarise the main changes and make comparisons where relevant.\n\nBefore: an open car park occupies the centre; a row of shops is on the east side; a bus stop is on the north edge. After: a pedestrian plaza replaces the car park; the shops remain; the bus stop moves south and a cycle station is installed at the north edge.",
    general: "Write to your local council about a recent change in your town centre. Describe what changed, explain one benefit and ask for an additional improvement.",
    task2: "In some cities, people are encouraged to live closer to workplaces. What are the advantages and disadvantages of this policy?",
  },
];

const speaking = [
  ["A public service you rely on", "Let's talk about public services. Which one do you use most often? Has the way you use it changed? Would you prefer using it online?",
    "Describe a public service that helped you recently. Say what it was, why you needed it and how it helped. Explain what could make it easier for other people to use.",
    "How should governments decide which services to fund first? Can a digital service be equally accessible to everybody? How could its quality be measured?"],
  ["A difficult decision", "Let's talk about decisions. Are you quick to make everyday decisions? Who do you ask for advice? When do you prefer to decide alone?",
    "Describe a difficult decision that you made. Say why it was difficult, what options you considered and what you chose. Explain what you learned from it.",
    "Should schools teach decision-making directly? When do groups make better choices than individuals? Can technology make some choices harder?"],
  ["Saving an old building", "Let's talk about buildings. What kind of buildings are common where you live? Do you enjoy visiting old buildings? How has your town changed?",
    "Describe an old building that you think should be preserved. Say where it is, what it was used for and what it looks like. Explain why it matters to people now.",
    "How should a city balance preservation and housing needs? Who should pay for expensive repairs? Are all historical buildings equally important?"],
  ["Learning from a mistake", "Let's talk about learning. Do you prefer to study alone or with someone? Do you enjoy learning practical tasks? How do you remember what you study?",
    "Describe a mistake that helped you learn something. Explain what you were trying to do, what went wrong and what you did afterwards. Say what you would do differently now.",
    "Why are some people unwilling to discuss mistakes? How can organisations learn from errors? Should schools reward the way students respond to a mistake?"],
  ["A meaningful journey", "Let's talk about transport. How do you travel to work or study? Do you enjoy walking? Is public transport popular where you live?",
    "Describe a journey that you remember well. Say where you went, who you travelled with and what happened. Explain why you still remember it.",
    "How could tourism be made less disruptive to residents? Are affordable flights always a benefit? How might people travel differently in the future?"],
  ["A useful disagreement", "Let's talk about discussion. Do you like speaking in groups? What topics do you usually discuss with friends? Do online discussions differ from in-person ones?",
    "Describe a conversation in which someone disagreed with you. Say who you were talking to, what you discussed and how you responded. Explain whether your opinion changed.",
    "How do people learn to disagree respectfully? Should universities teach this skill? Does a fast online discussion encourage people to change their minds?"],
];

export const productivePapers: Exercise[] = [
  ...(["academic", "general"] as const).flatMap((module) => writing.map((item, index): Exercise => ({
    id: `w-paper-${module}-${index + 1}`, title: item.title, skill: "writing", module, level: "advanced", questions: [],
    prompts: [
      { title: "Task 1", text: item[module], words: 150, minutes: 20 },
      { title: "Task 2", text: item.task2, words: 250, minutes: 40 },
    ],
  }))),
  ...speaking.map(([title, first, cue, discussion], index): Exercise => ({
    id: `s-paper-${index + 1}`, title, skill: "speaking", module: "both", level: "advanced", questions: [],
    prompts: [
      { title: "Part 1", text: first, minutes: 5 },
      { title: "Part 2", text: cue, minutes: 3 },
      { title: "Part 3", text: discussion, minutes: 5 },
    ],
  })),
];
