"use client";

import { ArrowRight, Target, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { defaultGoal, moduleName, skillInfo, skills, type Goal, type Module } from "./model";

export default function GoalForm({ value, onSave, onClose }: { value: Goal | null; onSave: (goal: Goal) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Goal>(value ?? defaultGoal);
  const limits = Array.from({ length: 11 }, (_, i) => 4 + i / 2);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ ...draft, name: draft.name.trim() });
  }

  return <dialog ref={dialog} className="study-dialog goal-dialog" onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="goal-title">
    <div className="study-dialog-inner">
      <div className="dialog-head"><span className="study-skill-icon blue"><Target size={22} /></span><button type="button" className="icon-button" aria-label="Yopish" onClick={onClose}><X size={21} /></button></div>
      <h2 id="goal-title">IELTS maqsadingiz</h2>
      <p>Reja uchun modul, band va vaqtni belgilang.</p>
      <form onSubmit={submit} className="goal-form">
        <label>Ismingiz <span>(ixtiyoriy)</span><input value={draft.name} maxLength={50} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Ismingiz" /></label>
        <label>IELTS moduli<select value={draft.module} onChange={(event) => {
          const module = event.target.value as Module;
          setDraft({ ...draft, module, baseline: module === draft.module ? draft.baseline : {} });
        }}>{Object.entries(moduleName).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <label>Overall maqsad<select value={draft.target} onChange={(event) => setDraft({ ...draft, target: Number(event.target.value) })}>
          {limits.map((band) => <option key={band} value={band}>{band.toFixed(1)}</option>)}</select></label>
        <label>Har bir bo‘lim uchun minimum<select value={draft.minimum} onChange={(event) => setDraft({ ...draft, minimum: Number(event.target.value) })}>
          <option value={0}>Belgilanmagan</option>{limits.map((band) => <option key={band} value={band}>{band.toFixed(1)}</option>)}</select></label>
        <label>Imtihon sanasi <span>(ixtiyoriy)</span><input type="date" value={draft.examDate} onChange={(event) => setDraft({ ...draft, examDate: event.target.value })} /></label>
        <label>Kunlik mashq vaqti<select value={draft.minutes} onChange={(event) => setDraft({ ...draft, minutes: Number(event.target.value) })}>
          {[10, 15, 25, 30, 45, 60, 90].map((minutes) => <option key={minutes} value={minutes}>{minutes} daqiqa</option>)}</select></label>
        <label>Haftada mashq kunlari<select value={draft.weeklyDays ?? 5} onChange={(event) => setDraft({ ...draft, weeklyDays: Number(event.target.value) })}>
          {[3, 4, 5, 6, 7].map((days) => <option key={days} value={days}>{days} kun</option>)}</select></label>
        <fieldset className="goal-baseline"><legend>Avvalgi natijangiz bormi? <span>(ixtiyoriy)</span></legend>
          {skills.map((skill) => <label key={skill}>{skillInfo[skill].name}<input type="number" min="0" max="9" step="0.5" placeholder="—" value={draft.baseline[skill] ?? ""} onChange={(event) => {
            const baseline = { ...draft.baseline };
            if (event.target.value === "") delete baseline[skill];
            else baseline[skill] = Number(event.target.value);
            setDraft({ ...draft, baseline });
          }} /></label>)}</fieldset>
        <button type="submit" className="primary full">Rejani saqlash <ArrowRight size={18} /></button>
      </form>
    </div>
  </dialog>;
}
