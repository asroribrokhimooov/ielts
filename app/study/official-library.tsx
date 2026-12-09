"use client";

import { ArrowUpRight, BookOpen, ClipboardCheck } from "lucide-react";
import { useState } from "react";
import { moduleName, skills, skillInfo, type Module, type Skill } from "./model";

const practice = "https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests";
const ielts = "https://ielts.org/take-a-test/preparation-resources";
const resources = [
  { title: "IELTS on computer familiarisation", organization: "British Council", url: `${practice}/ielts-familiarisation-test`, kind: "Rasmiy namuna", skill: "all", module: "both" },
  { title: "IELTS sample test questions", organization: "IELTS", url: `${ielts}/sample-test-questions`, kind: "Rasmiy namuna", skill: "all", module: "both" },
  { title: "Listening practice tests", organization: "British Council", url: `${practice}/academic/listening`, kind: "Rasmiy mashq", skill: "listening", module: "both" },
  { title: "Academic Reading practice tests", organization: "British Council", url: `${practice}/academic/reading`, kind: "Rasmiy mashq", skill: "reading", module: "academic" },
  { title: "General Training Reading practice tests", organization: "British Council", url: `${practice}/general-training/reading`, kind: "Rasmiy mashq", skill: "reading", module: "general" },
  { title: "Academic Writing practice tests", organization: "British Council", url: `${practice}/academic/writing`, kind: "Rasmiy mashq", skill: "writing", module: "academic" },
  { title: "General Training Writing practice tests", organization: "British Council", url: `${practice}/general-training/writing`, kind: "Rasmiy mashq", skill: "writing", module: "general" },
  { title: "Writing test resources and band descriptors", organization: "IELTS", url: `${ielts}/writing-test-resources`, kind: "Baholash mezonlari", skill: "writing", module: "both" },
  { title: "Speaking practice tests", organization: "British Council", url: `${practice}/academic/speaking`, kind: "Rasmiy mashq", skill: "speaking", module: "both" },
  { title: "IELTS 21 Academic", organization: "Cambridge University Press & Assessment", url: "https://www.cambridge.org/in/cambridgeenglish/catalog/cambridge-english-exams-ielts/ielts-21-practice-tests/ielts-21-practice-tests-academic-students-book-answers-digital-pack?format=DO&isbn=9781009826723", kind: "Haqiqiy test to‘plami · nashr", skill: "all", module: "academic" },
  { title: "IELTS 21 General Training", organization: "Cambridge University Press & Assessment", url: "https://www.cambridge.org/in/cambridgeenglish/catalog/cambridge-english-exams-ielts/ielts-21-practice-tests/ielts-21-practice-tests-general-training-students-book-answers-digital-pack?format=DO&isbn=9781009826730", kind: "Haqiqiy test to‘plami · nashr", skill: "all", module: "general" },
];

export default function OfficialLibrary({ module }: { module: Module }) {
  const [skill, setSkill] = useState<Skill | "all">("all");
  const filtered = resources.filter((item) => (item.module === "both" || item.module === module) &&
    (skill === "all" || item.skill === "all" || item.skill === skill));
  return <section className="study-panel official-library">
    <div className="panel-heading"><div><h2>Rasmiy IELTS kutubxonasi</h2><p>{moduleName[module]} · IELTS hamkorlarining saytlari va Cambridge test nashrlari</p></div><span className="study-skill-icon green"><BookOpen size={20} /></span></div>
    <div className="study-switch official-filters" aria-label="Rasmiy IELTS mashqlari">
      <button type="button" aria-pressed={skill === "all"} onClick={() => setSkill("all")}>Barchasi</button>
      {skills.map((entry) => <button key={entry} type="button" aria-pressed={skill === entry} onClick={() => setSkill(entry)}>{skillInfo[entry].name}</button>)}
    </div>
    <div className="official-grid">{filtered.map((item) => <a className="library-item" href={item.url} target="_blank" rel="noreferrer" key={item.url}>
      <span className="study-skill-icon blue"><ClipboardCheck size={17} /></span>
      <span><strong lang="en">{item.title}</strong><small>{item.organization} · {item.kind}</small></span><ArrowUpRight size={16} />
    </a>)}</div>
  </section>;
}
