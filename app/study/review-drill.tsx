"use client";

import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { dayKey, type Review } from "./model";
import { normalizeAnswer, scheduleReview } from "./progress";
import type { ReviewSchedule } from "./model";
import { fmtQuestion } from "./study-labels";

export default function ReviewDrill({ item, previous, onResult, onClose }: {
  item: Review; previous: ReviewSchedule | undefined; onResult: (entry: ReviewSchedule) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [answer, setAnswer] = useState("");
  const [outcome, setOutcome] = useState<{ correct: boolean; schedule: ReviewSchedule } | null>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function check(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim() || outcome) return;
    const correct = item.answers.some((accepted) => normalizeAnswer(accepted) === normalizeAnswer(answer));
    const schedule = scheduleReview(previous, correct);
    setOutcome({ correct, schedule });
    onResult(schedule);
  }

  return <dialog ref={dialog} className="study-dialog" aria-labelledby="drill-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <div className="study-dialog-inner">
      <div className="dialog-head"><span className="study-skill-icon blue"><RotateCcw size={20} /></span><button className="icon-button" type="button" aria-label="Yopish" onClick={onClose}><X size={20} /></button></div>
      <h2 id="drill-title">Xatoni takrorlash</h2><p>{fmtQuestion(item)} · {item.title}</p>
      <form onSubmit={check} className="revision-form">
        <fieldset disabled={Boolean(outcome)}><legend lang="en">{item.prompt}</legend>
          {item.options ? <div className="chip-grid">{item.options.map((option) => <label key={option} className="chip" lang="en">
            <input type="radio" name="review-answer" checked={answer === option} onChange={() => setAnswer(option)} /><span>{option}</span>
          </label>)}</div> : <input lang="en" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Your answer" maxLength={150} />}
        </fieldset>
        {outcome ? <div className="review-outcome" role="status">
          <strong>{outcome.correct ? "To‘g‘ri javob" : "Javobni yana ko‘rib chiqing"}</strong>
          <p lang="en">{item.answers[0]} — {item.explanation}</p>
          {outcome.schedule.due > dayKey(new Date()) && <p>Keyingi takrorlash {outcome.schedule.due}.</p>}
          <button className="primary" type="button" onClick={onClose}>Yakunlash <Check size={17} /></button>
        </div> : <button className="primary" type="submit" disabled={!answer.trim()}>Javobni tekshirish <ArrowRight size={17} /></button>}
      </form>
    </div>
  </dialog>;
}
