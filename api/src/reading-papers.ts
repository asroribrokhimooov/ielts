import type { Exercise, QuestionType } from "./advanced-content";

type Question = [prompt: string, answer: string, explanation: string, kind?: QuestionType, options?: string[]];

function paper(id: string, module: "academic" | "general", mockSlot: number, title: string, source: string, questions: Question[]): Exercise {
  return {
    id, module, mockSlot, title, source, skill: "reading", level: "advanced",
    questions: questions.map(([prompt, answer, explanation, kind, options], index) => ({
      id: `${id}-${index + 1}`, prompt, answers: [answer], explanation, kind: kind ?? "completion",
      options: kind === "true-false" ? ["True", "False", "Not Given"] : kind === "yes-no" ? ["Yes", "No", "Not Given"] : options,
    })),
  };
}

const headings = ["A temporary solution becomes permanent", "A measurement problem", "Searching for more than a single cause", "An early idea tested at full scale", "Choosing locations on existing routes", "A practical lesson for other cities"];

export const readingPapers = [
  paper("r-paper-a1", "academic", 0, "Designing shade for a changing city",
    `A. In the historic district of Halvern, a network of narrow streets provides reliable afternoon shade. But when a new tram line connected residential areas with the centre, many passengers had to wait on wide, previously industrial roads. The transport authority commissioned shade structures as a temporary measure pending tree planting. Within two summers it decided to retain the structures alongside the trees: the two could cover different positions and times of day.

B. The initial bid required shelters to lower nearby air temperatures. The research team, however, noticed that measurements taken inside the shelters differed little from those on adjacent pavements. What changed considerably was the radiant heat reaching a person. Volunteers rated their comfort far higher under a roof even at the same air temperature. The next version of the contract therefore specified a reduction in radiant exposure.

C. Roof material was one factor. Metal roofs absorbed heat during early afternoon and released it later, while woven screens retained less heat but performed poorly in heavy wind. The shape of the shelter also mattered. A broad, low roof was useful around noon; at five in the evening, a narrow screen to the west blocked more of the direct sun. Researchers recommended a combination because a single structure rarely suited every time and location.

D. There was a further problem with evaluation. Sensors could measure heat and the authority could record ticket sales, but neither gave a reliable account of who had been discouraged from travelling on particularly hot days. The team recruited volunteers at local health centres as well as at tram stops. The revised sample included residents who rarely took the tram, a group missing from the first survey.

E. When planners allocated money for permanent work, they did not simply pick sites with the greatest thermal benefit. They gave priority to stops without an alternative shaded route and to places used by residents making regular hospital journeys. Some busy central stops were moved down the list because passengers there could wait under the roofs of adjacent shops.

F. Halvern now treats shade as part of the journey rather than a feature of the stop alone. An audit begins at the point where a passenger leaves home and includes road crossings, benches and links with other services. The approach can be applied elsewhere, but the authority cautions that useful shade depends on latitude, street orientation and time of year. Repeating the same shelter design at every stop is rarely the best use of a limited budget.`,
    [
      ["Choose the best heading for paragraph A.", headings[0], "The authority retained temporary structures alongside trees.", "headings", headings],
      ["Choose the best heading for paragraph C.", headings[2], "Paragraph C distinguishes the effects of roof material and shelter shape.", "headings", headings],
      ["Choose the best heading for paragraph D.", headings[1], "The original survey missed people who rarely travelled.", "headings", headings],
      ["Choose the best heading for paragraph E.", headings[4], "The locations were selected with existing travel routes in mind.", "headings", headings],
      ["Choose the best heading for paragraph F.", headings[5], "The final paragraph describes a method that other cities can adapt.", "headings", headings],
      ["The shelters and trees can provide shade at different times.", "True", "Paragraph A says they cover different places and times.", "true-false"],
      ["Air temperatures fell sharply inside the original shelters.", "False", "Paragraph B says that air temperatures differed little.", "true-false"],
      ["Public health centres paid for the second survey.", "Not Given", "The centres were used for recruitment. Payment is not described.", "true-false"],
      ["What kind of heat exposure did the new contract address?", "radiant", "Paragraph B names radiant exposure.", "completion"],
      ["Which material performed poorly in strong wind?", "woven screens", "This limitation is given in paragraph C."],
      ["Residents travelling to what type of place received priority?", "hospital", "Paragraph E mentions regular hospital journeys."],
      ["Why did some busy central stops move down the list?", "Nearby shops already provided shade", "The roofs of adjacent shops gave passengers shelter.", "multiple-choice", ["They no longer received tram service", "Nearby shops already provided shade", "Trees had already been planted at every stop", "Residents objected to the shelters"]],
      ["Which factor belongs in an audit of the whole trip?", "Links with other services", "Paragraph F includes links between services in the audit.", "multiple-choice", ["The cost of all tram tickets", "The construction date of each route", "Average train speed", "Links with other services"]],
    ]),
  paper("r-paper-a2", "academic", 1, "Repair, replacement and the lifetime of phones",
    `A. The label on a phone box rarely says how long the product will last. A laboratory can put a screen through thousands of cycles or drop a sample from a fixed height, but these measurements say little about whether an owner will keep using the device. Mira Chao, an engineer who studied discarded electronics, argues that the useful lifetime of a phone is often determined by a simple transaction: what happens the first time its battery or screen needs replacing.

B. Chao's team selected repair shops in three cities and followed two groups of customers for eighteen months. One group received an estimate made up of parts and labour. The other group received the same price but was also told how long the repair was expected to take and whether a loan device was available. The second group accepted more repairs, particularly where a phone was used for work. This suggests that certainty about the time without a device can be as important as the quoted cost.

C. Two local councils separately ran a repair voucher scheme. Early reports counted every redeemed voucher as a prevented purchase. The researchers found a problem with this calculation. Many recipients said they had already booked a repair before learning about the scheme. The better question was how many would have replaced a device without the voucher. Once this was considered, the estimated effect fell but remained positive for relatively old devices.

D. It was tempting to conclude that repairing a phone always reduced its environmental impact. The team instead compared several repairs. Replacing a battery had a relatively small material cost and typically extended use by more than a year. A screen that included a metal frame had a much higher material cost. Even this repair could be worthwhile, but the result depended on how well the device performed afterwards and how long the owner actually kept it.

E. To make comparisons possible, the researchers asked owners to return a brief survey every three months rather than answer a single question about their intentions at the shop. They also recommended separating design features, such as removable parts, from service promises, such as weekend appointments and reliable delivery dates. A device can score well on one and poorly on the other.

F. Chao does not propose a single mandatory lifetime for every device. She favours a clear notice describing parts availability, expected turnaround and software support. This would let buyers compare the likely experience of ownership before rather than after the first fault.`,
    [
      ["What event does Chao regard as particularly important?", "The first repair decision", "Paragraph A focuses on the first time a battery or screen needs replacing.", "multiple-choice", ["The manufacturer's launch date", "The first repair decision", "The first software installation", "The last laboratory drop test"]],
      ["How long were the customers followed? Use a phrase from the text.", "eighteen months", "Paragraph B states that the study lasted eighteen months."],
      ["What was offered as an alternative while a phone was being repaired?", "loan device", "Paragraph B mentions information on availability of a loan device."],
      ["The groups in the shop study were offered different repair prices.", "False", "Paragraph B says both received the same price.", "true-false"],
      ["The extra information had a marked effect among people using a phone for work.", "True", "Paragraph B says acceptance increased particularly among these users.", "true-false"],
      ["The total value of the vouchers was the same in both councils.", "Not Given", "Paragraph C describes the evaluation, not voucher values.", "true-false"],
      ["What assumption made the original voucher figures too high?", "Every voucher stopped a new purchase", "The original reports treated every redemption as a prevented purchase.", "multiple-choice", ["All repairs required a voucher", "Every voucher stopped a new purchase", "New phones had more faults than old phones", "All devices cost the same to repair"]],
      ["Which repair typically extended use by more than a year?", "battery", "Paragraph D makes this observation about a battery replacement."],
      ["What was built into the costly screen assembly?", "metal frame", "Paragraph D includes a screen with a metal frame."],
      ["How frequently were owners asked to return a survey?", "every three months", "Paragraph E specifies a survey every three months."],
      ["Which is a design feature in the passage?", "Removable parts", "Paragraph E separates removable components from service promises.", "multiple-choice", ["Reliable delivery dates", "Weekend appointments", "Removable parts", "Parts availability notices"]],
      ["The writer supports requiring every phone to last the same number of years.", "No", "The final paragraph rejects a single mandatory lifetime.", "yes-no"],
      ["The writer believes buyers should see support information before a fault occurs.", "Yes", "Chao wants ownership details visible before the first fault.", "yes-no"],
    ]),
  paper("r-paper-a3", "academic", 2, "Why libraries keep redundant data",
    `A. When the Ashcombe Archive digitised a set of municipal maps, it stored three copies: an editable copy, a public copy and a preservation copy. To outsiders, these looked like duplicate files. Archivists viewed the three as performing different jobs. The public copy could be made smaller so that residents could download it. The preservation copy was meant to keep every detail, including some imperfections in the printing.

B. Duplicate files are useful only if they fail independently. A fire at one site, or an administrator deleting the same directory from connected systems, can remove several copies at once. Ashcombe therefore moved one set to a second location and disconnected the preservation storage from the public network. The system is briefly connected when a new batch is added. Once the transaction is verified, the connection is removed again.

C. Physical separation has limits. A flawed export, for example, can be copied perfectly to different sites while still losing colour information. The team therefore calculates a checksum when a file enters the archive and compares it with the original after any move. That verifies that the copy is unchanged. It does not show whether the image represented the original map accurately. For that, trained staff compare selected images against the paper maps under consistent lighting.

D. Early budget estimates favoured replacing file formats as soon as a new standard appeared. Each change, however, introduced a chance that some annotations or transparency information would be lost. Technical staff instead scheduled reviews. They now change format after an identified problem, such as a reader no longer being available in the archive's supported software.

E. Researchers interviewed at the archive favoured keeping records of changes. A court boundary map that looks different from a copy published a decade earlier can lead readers to blame the mapmaker, when in fact a new display setting caused the difference. Ashcombe adds a note that describes any visual conversion and keeps an earlier copy whenever the rights permit it. Researchers can request an explanation of which version they are seeing.

F. The director argues that public demand should inform the catalogue but should not dictate preservation priorities. Records downloaded rarely can have legal importance, and constantly accessed records are often available from several other sources. The archive assesses risk, rights, and the uniqueness of each item as well as popularity. A project that looks less efficient in the short term can therefore save time and uncertainty in the future.`,
    [
      ["Which copy was designed to retain imperfections?", "preservation copy", "Paragraph A gives this function to the preservation copy."],
      ["Why were public copies sometimes smaller?", "To make files easier to download", "Paragraph A says smaller files made access easier for residents.", "multiple-choice", ["To make files easier to download", "To reduce the number of map records", "To correct original printing errors", "To avoid making a preservation copy"]],
      ["What problem can connected systems share?", "An administrator can delete several copies together", "Paragraph B gives accidental deletion of the same directory as an example.", "multiple-choice", ["Only one printer can be connected", "An administrator can delete several copies together", "The checksums all expire at once", "Each network uses a different colour model"]],
      ["Storage is reconnected briefly when more files are admitted.", "True", "Paragraph B describes reconnection for a new batch.", "true-false"],
      ["A checksum tells staff how faithfully a map was scanned.", "False", "Paragraph C says a checksum checks whether the copy changed, not its visual accuracy.", "true-false"],
      ["The archive checks every paper map against its scan.", "False", "Paragraph C says staff compare selected images.", "true-false"],
      ["What is controlled during comparison with the original paper?", "lighting", "Paragraph C specifies consistent lighting."],
      ["What caused concern about frequent conversions?", "Some details might be lost", "Paragraph D refers to annotations and transparency information.", "multiple-choice", ["The paper maps would have to be sold", "Most files were too small to convert", "Some details might be lost", "Public download times would double"]],
      ["The archive employs more curators now than when the maps were first scanned.", "Not Given", "The number of staff is not reported in the text.", "true-false"],
      ["Which records of the conversion are stored for researchers?", "note", "Paragraph E says Ashcombe adds a note describing a visual conversion."],
      ["The archive always keeps the earlier copy after a visual conversion.", "False", "Paragraph E qualifies this with 'whenever the rights permit it'.", "true-false"],
      ["The director thinks popularity should be the only preservation criterion.", "No", "Paragraph F explicitly identifies other factors.", "yes-no"],
      ["The director suggests that a low-use item can have legal value.", "Yes", "Paragraph F makes exactly this point.", "yes-no"],
      ["What quality besides risk and rights is considered?", "uniqueness", "Paragraph F lists the uniqueness of each item."],
    ]),
  paper("r-paper-g1", "general", 0, "Community facilities and timetables",
    `Notice A — Pine Lane Pool
Public swimming starts at 7 am on weekdays and at 9 am on Saturday. The teaching pool closes between noon and 2 pm every Thursday, but the main pool remains open. During public hours, children under eight must be accompanied by an adult in the water. Loan lockers take a refundable one-pound coin. Pre-booking applies only to swimming lessons.

Notice B — Northgate Study Centre
Members may reserve individual desks for three hours at a time. Evening bookings may be made online up to seven days in advance. The silent room has no charging sockets; laptop users who need power should book a desk in the main room. Personal belongings left after closing are kept at reception for two working days.

Notice C — Elm Court Repair Workshop
Learners may bring a small piece of furniture on the first Saturday of each month. Tools and safety goggles are provided. Participants are asked to bring their own gloves. Large electrical items are excluded because the staff are not qualified to test them. All unused places are released at 10.15 am.

Notice D — Fern Hill Community Garden
The garden is free to visit during daylight hours. Guided tours run at 11 am on the second Sunday of the month and can be booked by telephone. Groups of eight or more should book a private tour. Dogs are welcome in the entrance area only. Anyone interested in getting a plot must attend a short introduction before applying.`,
    [
      ["Which notice states that a deposit is returned after using a locker?", "A", "Notice A describes a refundable coin.", "matching", ["A", "B", "C", "D"]],
      ["Which notice mentions equipment users must supply themselves?", "C", "Notice C says users bring their own gloves.", "matching", ["A", "B", "C", "D"]],
      ["Which notice has a separate arrangement for larger groups?", "D", "Groups of eight or more book a private tour.", "matching", ["A", "B", "C", "D"]],
      ["Which notice says belongings are held at the reception desk?", "B", "Notice B describes property left after closing.", "matching", ["A", "B", "C", "D"]],
      ["The main pool closes for two hours every Thursday.", "False", "Only the teaching pool closes.", "true-false"],
      ["Every swimming session requires a booking.", "False", "Only lessons have to be booked.", "true-false"],
      ["The study centre charges a higher fee for evening desks.", "Not Given", "No fee information is given.", "true-false"],
      ["Laptop users can charge devices in the main room.", "True", "Notice B directs people who need power to the main room.", "true-false"],
      ["Which piece of protective equipment is offered at Elm Court? Give one or two words.", "safety goggles", "These are provided by Elm Court."],
      ["What item of clothing should participants bring to Elm Court?", "gloves", "The notice asks them to bring their own gloves."],
      ["How do visitors book a guided garden tour?", "telephone", "Guided tours can be booked by telephone."],
      ["Where are dogs permitted at the garden?", "entrance area", "Dogs are permitted in the entrance area only."],
      ["What must a prospective plot holder attend?", "introduction", "An introduction is required before applying."],
    ]),
  paper("r-paper-g2", "general", 1, "Working at the North Quay theatre",
    `A. New members of the front-of-house team should arrive at the staff entrance half an hour before the performance. A manager will check names against the staff list. Anyone absent from the list should stay with the manager until a shift has been confirmed. Staff ID must remain visible. Radios are issued at the main desk and should be returned there at the end of the evening.

B. Every staff member starts at one allocated position. Ushers guide visitors to seats. Information staff help visitors with access needs or refreshments. Cashiers handle all tickets and payments. A visitor who wants to exchange a ticket should go to the cashier, even if the visitor purchased the ticket online. The duty manager handles refunds and any serious complaints.

C. The main auditorium doors normally close when the show starts. Late visitors may wait in the foyer. In repertory shows, the stage manager will identify a suitable break to admit them. They must not be sent in during a scene unless the stage manager has agreed. In a lecture or public talk, seating is possible throughout, but late visitors use the entrance at the rear.

D. Equipment checks focus on safety before comfort. A blocked emergency exit must be reported immediately and kept clear with assistance from another staff member. Staff can give a visitor extra seating space where available, but they should avoid moving a person who has already requested an accessible seat without checking first. Any first-aid incident should be recorded on the standard form before the shift ends.

E. At closing time, visitors leave through two main doors and staff remain until the last visitor has gone. A supervisor is responsible for turning off the public lights. At the end of a shift, send rota changes for the following week to the scheduling office. Requests submitted after Friday noon are considered only if another employee has already agreed to take the shift.`,
    [
      ["Which paragraph describes requests for next week's shift changes?", "E", "Paragraph E gives instructions for submitting rota changes.", "matching", ["A", "B", "C", "D", "E"]],
      ["Which paragraph explains the handling of online ticket exchanges?", "B", "Ticket exchanges go through the cashier in B.", "matching", ["A", "B", "C", "D", "E"]],
      ["Which paragraph tells staff where to collect a radio?", "A", "The radio desk is identified in A.", "matching", ["A", "B", "C", "D", "E"]],
      ["Which paragraph covers accessible seating?", "D", "Paragraph D explains when to check before moving a visitor.", "matching", ["A", "B", "C", "D", "E"]],
      ["Which staff member can approve refunds?", "duty manager", "The duty manager handles refunds."],
      ["Where do late visitors wait during a repertory show?", "foyer", "Paragraph C names the foyer."],
      ["Where should a latecomer enter during a lecture?", "rear", "Paragraph C specifies the entrance at the rear."],
      ["What record must be completed for a first-aid incident? Use one or two words.", "standard form", "Paragraph D says use the standard form."],
      ["Who turns off the public lights?", "supervisor", "Paragraph E assigns public lights to a supervisor."],
      ["A person not on the staff list should start work immediately.", "False", "They stay with the manager until the shift is confirmed.", "true-false"],
      ["Cashiers receive special training before their first shift.", "Not Given", "The passage names their duties, but gives no training information.", "true-false"],
      ["The start of a lecture prevents all further admissions.", "False", "Late visitors can be seated during a lecture.", "true-false"],
      ["A late change is only considered if a colleague has agreed to cover.", "True", "Paragraph E gives this condition.", "true-false"],
    ]),
  paper("r-paper-g3", "general", 2, "The station that lent out everyday tools",
    `A. Before the Seaford Tool Library opened, residents interested in making small repairs had two options: borrow from neighbours or buy tools they might never use again. A group met in a railway waiting room that had been closed to passengers. The railway operator offered temporary use of the room, provided that the entrance remained separate from the platforms.

B. The original stock came from donations. Many items were popular immediately, especially drills and brushes. But some donations turned out to be impractical. Spare parts for older power tools were difficult to find, and a number of items could not be checked safely. The group chose to accept tools only when it could verify that the safety features were intact and find the right instructions. Donors whose items could not be used were directed to a recycling service.

C. Volunteers expected demand to be greatest during the summer, when outdoor work is common. Instead, the busiest weeks were those before residents moved home. Borrowers used the tools to dismantle furniture, patch small holes and prepare belongings for sale. In response, the library offered a moving kit containing a screwdriver, a tape measure and protective sheets.

D. Not every tool is available for the same period. Standard items are issued for seven days. Items intended for short tasks, such as carpet cleaners, can be borrowed for three days. New borrowers complete a short safety check with a volunteer. Later, members can follow video instructions on the website and book by themselves. A reminder is sent the day before an item is due.

E. The library charges a modest annual fee, but the first year's membership is free for residents who join after attending a community workshop. The library does not use financial penalties for the first late return. A second late return means that the member must book in person for a month. If equipment is reported missing, the coordinator and borrower agree on a practical solution.

F. Researchers from a nearby university found that the library helped some people complete simple repairs earlier than they otherwise would have. The researchers used short interviews and compared when jobs were reported and finished. Their report made a careful distinction: the library could make repair easier to start, but the study had not tracked whether households saved money over a full year.

G. Demand has now led to plans for a second site. Volunteers would like the next branch to be closer to the bus station. The existing waiting room will still be used for storage and repairs. Organisers expect the model to grow through several small sites with shared stock rather than through one large centre that everyone has to travel to.`,
    [
      ["What building did the library use initially? Use up to three words.", "railway waiting room", "Paragraph A locates the initiative in a disused railway waiting room."],
      ["Who made the room available?", "railway operator", "The operator offered temporary use of the room."],
      ["Volunteers accepted all donations that were made to them.", "False", "Paragraph B states safety and documentation checks preceded acceptance.", "true-false"],
      ["The library sells donated tools when their spare parts are available.", "Not Given", "The passage says which donations are accepted, not that the tools are sold.", "true-false"],
      ["When was demand highest?", "Before people moved house", "Paragraph C explains that moving generated the most demand.", "multiple-choice", ["Before people moved house", "During the summer holidays", "Immediately after the railway closed", "While the new branch was being built"]],
      ["Which piece of measuring equipment is in the moving kit?", "tape measure", "Paragraph C identifies the tape measure."],
      ["What example is given of a three-day loan?", "carpet cleaners", "Paragraph D names carpet cleaners."],
      ["What do new borrowers complete with a volunteer?", "safety check", "Paragraph D names a short safety check."],
      ["Every new member pays a fee for the first year.", "False", "Workshop participants are eligible for a free first year.", "true-false"],
      ["Which penalty applies after a second late return?", "In-person booking for a month", "Paragraph E states that the member has to book in person.", "multiple-choice", ["A fixed financial penalty", "A ban on joining workshops", "In-person booking for a month", "Automatic termination of membership"]],
      ["The study measured annual household savings.", "False", "Paragraph F says annual savings were not tracked.", "true-false"],
      ["The research compared when local repairs were reported and finished.", "True", "Paragraph F describes the timing comparison.", "true-false"],
      ["Where do volunteers want the new branch to be closer to?", "bus station", "Paragraph G names the bus station."],
      ["What will small branches share?", "stock", "Paragraph G proposes small sites with shared stock."],
    ]),
];
