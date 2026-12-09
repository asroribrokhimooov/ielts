"use client";

import { Check, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { currentBands, defaultGoal, moduleName, shortDate, skillInfo, skills, type History, type Skill } from "./model";
import { fmtQuestion } from "./study-labels";

const periods = [7, 30, 0];

export default function Analytics({ history }: { history: History }) {
  const [period, setPeriod] = useState(30);
  const goal = history.goal ?? defaultGoal;
  const bands = currentBands(history);
  const inPeriod = history.results.filter((result) => result.module === goal.module &&
    (!period || Date.now() - Date.parse(result.date) <= period * 86_400_000));
  const overall = inPeriod.filter((result) => result.overall !== null && result.mode === "mock").slice(0, 8).reverse();
  const observed = inPeriod.flatMap(({ items }) => items);
  const typeData = new Map<string, { total: number; answered: number; correct: number }>();
  for (const item of observed) {
    const type = fmtQuestion(item);
    const current = typeData.get(type) ?? { total: 0, answered: 0, correct: 0 };
    typeData.set(type, { total: current.total + 1, answered: current.answered + Number(Boolean(item.submitted.trim())), correct: current.correct + Number(item.matched) });
  }
  const byType = [...typeData].sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);
  const totalAnswered = observed.filter(({ submitted }) => submitted.trim()).length;
  const totalCorrect = observed.filter(({ matched }) => matched).length;
  const fullMocks = inPeriod.filter(({ mode }) => mode === "mock").length;
  const studio = (history.studio ?? []).filter(({ date }) => !period || Date.now() - Date.parse(date) <= period * 86_400_000);
  const latestDelta = overall.length >= 2 ? (overall.at(-1)?.overall ?? 0) - (overall[0].overall ?? 0) : null;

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
      {latestDelta !== null && <p>Davrdagi o‘zgarish {latestDelta > 0 ? "+" : ""}{latestDelta.toFixed(1)} band. {overall.length} ta to‘rt ko‘nikmali natija.</p>}
      {overall.length ? <div className="trend-chart">{overall.map((item) => <article key={item.id}>
        <strong>{item.overall?.toFixed(1)}</strong><div className="trend-track"><span style={{ height: `${(item.overall ?? 0) / 9 * 100}%` }} /></div><small>{shortDate(item.date)}</small>
      </article>)}</div> : <p>Bu davrda to‘rtta bandi to‘ldirilgan mock natijasi yo‘q.</p>}
    </div>
    <div className="trend-section"><h3>Javob sifati va qamrov</h3>
      <div className="essay-stats"><div><strong>{totalAnswered ? Math.round(totalCorrect / totalAnswered * 100) : 0}%</strong><small>Berilgan javoblar aniqligi</small></div>
        <div><strong>{observed.length - totalAnswered}</strong><small>Bo‘sh qoldirilgan savol</small></div><div><strong>{fullMocks}</strong><small>To‘liq mock</small></div></div>
      {byType.length > 0 && <div className="analytics-list type-analytics">{byType.map(([type, score]) => <article key={type}>
        <div className="analytics-line"><strong>{type}</strong><span>{score.correct}/{score.total}</span></div>
        <progress value={score.correct} max={score.total} aria-label={type} />
        <p>{score.total - score.answered} bo‘sh · {score.answered - score.correct} xato{score.total < 5 ? " · kam namuna" : ""}</p>
      </article>)}</div>}
    </div>
    {studio.length > 0 && <div className="trend-section"><h3>Writing va Speaking mashqlari</h3>
      <div className="result-types"><span>Essay tekshiruvlari <strong>{studio.filter(({ type }) => type === "essay").length}</strong></span><span>Speaking suhbatlari <strong>{studio.filter(({ type }) => type === "speaking").length}</strong></span></div>
      {studio.slice(0, 5).map((item) => <Link className="history-row" key={item.id} href={item.type === "essay" ? "/essay-check" : "/speaking-coach"}><span><strong>{item.detail}</strong><small>{shortDate(item.date)}</small></span></Link>)}
    </div>}
  </section>;
}
