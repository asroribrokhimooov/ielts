import type { Exercise, QuestionType } from "./advanced-content";

type Question = [string, string | string[], string, QuestionType?, string[]?];
function section(slot: number, title: string, source: string, lines: [number, string][], questions: Question[]): Exercise {
  const id = `l-paper-${slot + 1}`;
  return {
    id, title, source, skill: "listening", module: "both", level: slot >= 2 ? "advanced" : "core", mockSlot: slot,
    audio: `/listening/${id}.mp3`, transcript: lines.map(([voice, line]) => `${voice === 0 ? "Speaker A" : "Speaker B"}: ${line}`).join("\n\n"), audioLines: lines,
    questions: questions.map(([prompt, answer, explanation, kind, options], index) => ({
      id: `${id}-${index + 1}`, prompt, answers: Array.isArray(answer) ? answer : [answer], explanation, kind: kind ?? "completion", options,
    })),
  };
}

const places = ["A", "B", "C", "D", "E"];

export const listeningPapers = [
  section(0, "Booking a community hall", "Part 1 · Questions 1–10. Complete the booking form. Write no more than two words and/or a number for each answer.", [
    [0, "Good afternoon, Woodbank Community Centre. How can I help?"],
    [1, "Hello. I was calling to reserve a room for a community supper. I thought we would use the small gallery, but we may have around forty guests."],
    [0, "In that case the gallery is too small. The Cedar Room is free. It seats up to sixty. Can I take a name?"],
    [1, "Amira Danton. Danton is spelled D A N T O N. We were hoping for the sixteenth of June."],
    [0, "That's a Tuesday and we already have a class. I can offer Thursday the eighteenth of June, on the same week."],
    [1, "The eighteenth is fine. We probably need to arrive around quarter past six."],
    [0, "That's fine. I'll list the booking start as six fifteen. The usual fee is eighty pounds, but community groups pay sixty-five."],
    [1, "Great. Is there a deposit?"],
    [0, "Yes, twenty pounds, which is returned after the room has been checked. You'll also need to bring tea towels. We supply plates and glasses."],
    [1, "And can guests park near the main entrance?"],
    [0, "It will be closed for pavement work. Use the car park behind the library. The caretaker on the evening is Peter. His office is next to the side entrance."],
    [1, "Should I email somebody to confirm numbers?"],
    [0, "Please use the booking form on our website rather than emailing. The final deadline is Monday, three days before the event."],
  ], [
    ["Contact surname", "Danton", "Amira spells her surname D A N T O N."],
    ["Room booked", "Cedar Room", "The small gallery is unsuitable. The Cedar Room is available."],
    ["Date in June", ["18", "18th", "eighteenth", "18 June"], "The caller accepts the eighteenth, rather than the sixteenth."],
    ["Start time", ["6:15", "6.15", "18:15", "6:15 pm"], "The booking time is confirmed as six fifteen."],
    ["Community group fee (£)", ["65", "sixty-five", "sixty five"], "The regular £80 becomes £65 for community groups."],
    ["Returnable deposit (£)", ["20", "twenty"], "The deposit is twenty pounds."],
    ["Item to bring", ["tea towels", "tea-towels"], "Plates and glasses are supplied. Tea towels are required."],
    ["Car park is behind the ___", "library", "Drivers must use the car park behind the library."],
    ["Caretaker's first name", "Peter", "Peter is on duty."],
    ["Day for confirming the booking form", "Monday", "The final deadline is Monday."],
  ]),
  section(1, "A new park visitor centre",
    "Part 2 · Questions 11–20. Answer the multiple-choice questions and identify locations on the plan.\n\nPlan (facing north)\nA · left of entrance        B · right of entrance\nC · central path junction\nD · western clearing        E · eastern clearing",
    [
      [0, "Welcome to Marlin Park. We moved the visitor centre to this site last month. The building at the north end is now used for conservation work, so please do not follow the old visitor signs."],
      [0, "The park's main walking routes are open. The route around the wetland is closed this week because staff are restoring a boardwalk, not because recent rain made it unsafe. There is a shorter route marked with blue posts and it returns here in about thirty minutes."],
      [0, "If you face north from the entrance, the information desk is immediately on your left. The bicycle hire counter, which used to be near the lake, is now on your right. You do not need to leave identification, but a bank card is required."],
      [0, "At the junction of the main paths you will see the meeting shelter. That's where guided walks start. The picnic area is further away in the western clearing. In the eastern clearing a raised platform gives visitors a clear view of nesting birds. It is intended for viewing only, so dogs must stay on the ground."],
      [0, "This afternoon's ranger talk is on pond insects. We advertised a talk on bats in the printed leaflet, but we've moved that session to next week. Please collect a free place at the information desk before one thirty. We expect the talk itself to last forty minutes."],
      [0, "Families can also use the activity sheet. You can take one without registering. If you finish it, return it to a member of staff at the information desk to pick up a postcard. Some older leaflets mention a sticker, but we no longer offer those."],
    ], [
      ["Why is the wetland route closed?", "Boardwalk restoration", "It is closed for planned boardwalk work, rather than due to the rain.", "multiple-choice", ["Nesting birds", "Heavy rain", "Boardwalk restoration"]],
      ["How long is the blue-post walk?", ["30", "30 minutes", "thirty minutes"], "The blue route returns in about thirty minutes."],
      ["Information desk", "A", "It is immediately left of the entrance when facing north.", "map", places],
      ["Bicycle hire", "B", "The hire counter is on the right.", "map", places],
      ["Meeting shelter", "C", "The shelter is at the main path junction.", "map", places],
      ["Picnic area", "D", "The picnic area is in the western clearing.", "map", places],
      ["Bird-viewing platform", "E", "The platform is in the eastern clearing.", "map", places],
      ["What is today's ranger talk about?", "pond insects", "The bat talk was moved and today's talk concerns pond insects."],
      ["What time is the booking deadline for the ranger talk?", ["1:30", "1.30", "13:30", "1:30 pm"], "Places must be collected before one thirty."],
      ["Reward for completing the activity sheet", "postcard", "The old sticker has been replaced with a postcard."],
    ]),
  section(2, "Planning a field study", "Part 3 · Questions 21–30. Listen to two students discuss a research design. Choose the correct option or complete the notes.", [
    [0, "Leah, I've looked at the notes for our study of school gardens. The main problem is that each school started with different soil."],
    [1, "Yes, I thought sunlight would be the biggest difference, but the plots get roughly the same amount. We need a way to account for soil. Let's take a sample before any seeds are planted."],
    [0, "Who should test the samples? I can do it, although Sophie has already been trained on the equipment."],
    [1, "Let's ask Sophie. I can inspect the gardens while she handles the tests. We won't need to go every day. Weekly visits are realistic."],
    [0, "The tutor asked us to record which plants have survived. What about their height? I suggest that we measure it every second visit."],
    [1, "Keep the height readings, but record the number of leaves as well. That tells us if there is growth even when height changes slowly. We should also check how consistently each school waters the plants."],
    [0, "Would the staff tell us if we asked?"],
    [1, "We should give each school a diary. The staff can write the time and amount, but we won't use names."],
    [0, "Good. For the comparison, I wanted to put all results on one graph."],
    [1, "Better to use three graphs, one for each school. It will be easier to see patterns. In the report we'll need to state that the results may not apply to other schools."],
    [0, "Fine. Then our next step is to arrange a meeting with the head teachers. We should finish that before the pilot, which is scheduled for October."],
  ], [
    ["What difference is the main concern?", "Soil", "They discuss sunlight but identify soil as the main difference.", "multiple-choice", ["Sunlight", "Soil", "Planting date"]],
    ["Soil samples must be collected before the ___ are planted.", "seeds", "Leah asks for samples before planting seeds."],
    ["Who will test the samples?", "Sophie", "They choose Sophie because she knows the equipment."],
    ["How often will they visit?", "weekly", "They settle on weekly visits."],
    ["What will be counted in addition to height and survival?", "leaves", "They choose the number of leaves as another measure."],
    ["Method for recording the watering", "diary", "A diary will be given to each school."],
    ["What information will the watering records omit?", "names", "The speakers agree not to use names."],
    ["How many graphs will the students make?", ["three", "3"], "They agree to make one graph for each of three schools."],
    ["What limitation will the report state?", "The results may not apply to other schools", "The sample does not justify generalising to all schools.", "multiple-choice", ["The soil cannot be tested accurately", "The results may not apply to other schools", "The students measured the wrong plants"]],
    ["Month of the pilot", "October", "The pilot is scheduled for October."],
  ]),
  section(3, "Managing light at night", "Part 4 · Questions 31–40. Complete the lecture notes. Write no more than two words and/or a number.", [
    [0, "Today we'll look at research on outdoor lighting. In the project I'll describe, the first surveys were carried out along a river rather than in the city centre. A river corridor let the team compare heavily lit sites with nearby darker areas."],
    [0, "The researchers used small cameras to record movement and separate sensors to record sources of light. Insects were counted in ten-minute periods. The first result was that the highest activity occurred immediately after sunset. An earlier pilot had looked only at midnight, which missed most of the activity."],
    [0, "The type of lamp also mattered. Warm white lights attracted fewer insects than blue-rich lights at the same brightness. The team then tested whether shielding made a difference. A metal shield was fitted above each lamp in one group, so light fell onto the path instead of spreading upwards."],
    [0, "The effect was strongest near water. On dry sites the difference was smaller. Still, the team hesitated to make claims about every species. A total number can look stable when one species has become more common and another less common."],
    [0, "A neighbouring town asked whether the lamps could be dimmed throughout the night. The team proposed a timer to dim them after eleven. A practical issue was public confidence. Some participants said they would walk more often where crossings were lit, even if quieter sections were dim."],
    [0, "The researchers advised an experiment that assessed safety perceptions and wildlife at the same time. They suggest measuring behaviour with pedestrian counters, not relying on opinions alone. The report recommends monitoring changes for a full year before making a permanent decision."],
  ], [
    ["Location type of initial surveys", ["river", "river corridor"], "The initial surveys were conducted alongside a river."],
    ["Equipment used to record movement", "cameras", "Small cameras recorded movement."],
    ["Length of each counting period in minutes", ["10", "ten"], "The counts were grouped into ten-minute periods."],
    ["Peak activity was immediately after ___", "sunset", "Peak activity occurred immediately after sunset."],
    ["Colour of light with fewer insects", "warm white", "Warm white attracted fewer insects than bluer light."],
    ["Material used for the shield", "metal", "A metal shield was fitted."],
    ["The strongest shielding effect occurred close to ___", "water", "The effect was strongest near water."],
    ["Device proposed to dim lamps", "timer", "The recommendation was to install a timer."],
    ["Equipment to measure walking behaviour", "pedestrian counters", "The lecture recommends pedestrian counters."],
    ["Recommended monitoring period", ["a full year", "one year", "1 year", "12 months"], "The report calls for a full year of monitoring."],
  ]),
];
