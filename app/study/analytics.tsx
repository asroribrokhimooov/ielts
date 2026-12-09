"use client";

import { Check, TrendingUp } from "lucide-react";
import { useState } from "react";
import { currentBands, defaultGoal, moduleName, shortDate, skillInfo, skills, type History, type Skill } from "./model";

const periods = [7, 30, 0];

export default function Analytics({ history }: { history: History }) {
  const [period, setPeriod] = useState(30);
  const goal = history.goal ?? defaultGoal;
  const bands = currentBands(history);
  const inPeriod = history.results.filter((result) => result.module === goal.module &&
    (!period || Date.now() - Date.parse(result.date) <= period * 86_400_000));
  const overall = inPeriod.filter((result) => result.overall !== null && result.mode === "mock").slice(0, 8).reverse();

  function accuracy(skill: Skill) {
    const samples = inPeriod.flatMap(({ breakdown }) => breakdown[skill] ? [breakdown[skill]] : []);
    const total = samples.reduce((sum, sample) => sum + sample.total, 0);
    return { total, hits: samples.reduce((sum, sample) => sum + sample.correct, 0) };
  }

  return <section className="study-panel advanced-analytics">
    <div className="panel-heading"><div><h2>O‘sish tahlili</h2><p>{moduleName[goal.module]} · avvalgi natija, amaliy aniqlik va maqsad</p></div><span className="study-skill-icon blue"><TrendingUp size={20} /></span></div>
    <div className="study-switch" aria-label="Tahlil davri">{periods.map((days) => <button key={days} type="button" aria-pressed={days === period} onClick={() => setPeriod(days)}>{days ? `${days} kun` : "Hammasi"}</button>)}</div>
    <div className="analytics-list">
      {skills.map((skill) => {
        const band = bands[skill];
        const start = goal.baseline[skill];
        const minimum = goal.minimum || goal.target;
        const { total, hits } = accuracy(skill);
        const reached = band !== undefined && band >= minimum;
        return <article key={skill}>
          <div className="analytics-line"><strong>{skillInfo[skill].name}</strong><span>{band === undefined ? "Band kutilmoqda" : `${band.toFixed(1)} / ${minimum.toFixed(1)}`} {reached && <Check size={15} aria-label="Maqsadga yetildi" />}</span></div>
          <progress value={Math.min(band ?? 0, minimum)} max={minimum} aria-label={`${skillInfo[skill].name} maqsadi`} />
          <p>{start !== undefined ? `Boshlang‘ich band ${start.toFixed(1)}` : "Boshlang‘ich band kiritilmagan"}{total ? ` · ${Math.round(hits / total * 100)}% aniqlik, ${total} savol` : ""}</p>
        </article>;
      })}
    </div>
    <div className="trend-section">
      <h3>Overall mock dinamikasi</h3>
      {overall.length ? <div className="trend-chart">{overall.map((item) => <article key={item.id}>
        <strong>{item.overall?.toFixed(1)}</strong><div className="trend-track"><span style={{ height: `${(item.overall ?? 0) / 9 * 100}%` }} /></div><small>{shortDate(item.date)}</small>
      </article>)}</div> : <p>Bu davrda to‘rtta bandi to‘ldirilgan mock natijasi yo‘q.</p>}
    </div>
  </section>;
}
