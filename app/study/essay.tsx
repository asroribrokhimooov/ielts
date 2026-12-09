"use client";

import { ArrowRight, BookOpen, CheckCircle2, FileText, PenLine, ScanText } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { studioRequest, type StudioEvent } from "./studio-client";

const tasks = {
  "academic-1": { name: "Academic Task 1", words: 150, minutes: 20 },
  "general-1": { name: "General Task 1", words: 150, minutes: 20 },
  "task-2": { name: "Task 2", words: 250, minutes: 40 },
};
type Task = keyof typeof tasks;
type Prompt = { id: string; title: string; text: string };
type EssayResult = {
  words: number; minimum: number; paragraphs: number; sentences: number; averageWords: number; gaps: number;
  issues: { quote: string; title: string; tip: string; index: number }[];
  criteria: { id: string; title: string; signal: string; evidence: string; tips: string[] }[];
  keywords: string[]; nextStep: string;
};
type Draft = { task: Task; prompt: string; answer: string };
type Checked = Draft & { id: string; result: EssayResult; date: string };
const draftKey = "edvex.essay-draft.v1";
const entriesKey = "edvex.essays.v1";
const initialDraft: Draft = { task: "task-2", prompt: "", answer: "" };

export default function Essay({ onComplete }: { onComplete: StudioEvent }) {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [entries, setEntries] = useState<Checked[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [show, setShow] = useState<Checked | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [libraryIssue, setLibraryIssue] = useState(false);
  const [reload, setReload] = useState(0);
  const editor = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const localDraft = localStorage.getItem(draftKey);
      const localEntries = localStorage.getItem(entriesKey);
      if (localDraft) setDraft(JSON.parse(localDraft) as Draft);
      if (localEntries) {
        const saved = JSON.parse(localEntries) as Checked[];
        setEntries(saved);
        setShow(saved[0] ?? null);
      }
    } catch { setError("Saqlangan yozuvlarni ochib bo‘lmadi."); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
    } catch { setError("Qoralamani saqlab bo‘lmadi."); }
  }, [draft, ready]);

  useEffect(() => {
    const request = new AbortController();
    setLibraryIssue(false);
    setPrompts([]);
    void studioRequest<{ prompts: Prompt[] }>(`prompts?task=${draft.task}`, undefined, request.signal)
      .then(({ prompts: available }) => { if (!request.signal.aborted) setPrompts(available); })
      .catch(() => { if (!request.signal.aborted) setLibraryIssue(true); });
    return () => request.abort();
  }, [draft.task, reload]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await studioRequest<EssayResult>("essay", draft);
      const checked = { ...draft, id: crypto.randomUUID(), date: new Date().toISOString(), result };
      const history = [checked, ...entries].slice(0, 12);
      setEntries(history);
      setShow(checked);
      try { localStorage.setItem(entriesKey, JSON.stringify(history)); } catch { setError("Tekshiruv tarixini saqlab bo‘lmadi."); }
      onComplete("essay", `${tasks[draft.task].name} · ${result.words} so‘z · ${result.issues.length} ta qayta tekshiruv`);
    } catch {
      setError("Tahlilni olib bo‘lmadi. Savol matni va javobni tekshirib, qayta urinib ko‘ring.");
    } finally {
      setBusy(false);
    }
  }

  const count = draft.answer.match(/[a-z]+(?:['’-][a-z]+)*/gi)?.length ?? 0;
  const config = tasks[draft.task];
  const previous = show && entries.find((entry) => entry.id !== show.id && entry.task === show.task && entry.prompt === show.prompt);
  return <div className="studio-layout">
    <div className="studio-banner">
      <span className="study-skill-icon blue"><ScanText size={24} /></span>
      <div><h2>Yozuvni tahrirlang</h2><p>IELTS Writing mezonlari bo‘yicha dalil, til kuzatuvlari va keyingi tahrir.</p></div>
      <span className="studio-banner-tag">Writing Studio</span>
    </div>
    <div className="studio-grid">
      <section className="study-panel studio-editor">
        <div className="panel-heading"><div><h2>Yozuv stoli</h2><p>Topshiriqni tanlang va ingliz tilida javob yozing.</p></div><span className="study-skill-icon blue"><PenLine size={20} /></span></div>
        <form className="studio-form" onSubmit={submit}>
          <label>Topshiriq turi<select value={draft.task} onChange={(event) => setDraft({ ...draft, task: event.target.value as Task, prompt: "" })}>
            {Object.entries(tasks).map(([id, task]) => <option value={id} key={id}>{task.name}</option>)}
          </select></label>
          <label>Topshiriqlar kutubxonasi<select value={prompts.find((prompt) => prompt.text === draft.prompt)?.id ?? ""} onChange={(event) => {
            const prompt = prompts.find(({ id }) => id === event.target.value);
            if (prompt) setDraft({ ...draft, prompt: prompt.text });
          }}><option value="">Mavzu tanlang</option>{prompts.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</select></label>
          {libraryIssue && <button className="text-button" type="button" onClick={() => setReload(reload + 1)}>Kutubxonani qayta yuklash <ArrowRight size={16} /></button>}
          <label>Savol matni<textarea aria-label="Savol matni" lang="en" rows={3} minLength={12} maxLength={3500} required value={draft.prompt}
            placeholder="Choose a prompt or paste a Writing question" onChange={(event) => setDraft({ ...draft, prompt: event.target.value })} /></label>
          <label>Javobingiz<textarea aria-label="Essay javobi" lang="en" ref={editor} rows={11} minLength={25} maxLength={18000} required value={draft.answer}
            placeholder="Write your response in English…" onChange={(event) => setDraft({ ...draft, answer: event.target.value })} /></label>
          <div className="studio-editor-foot"><span>{count}/{config.words} so‘z · {config.minutes} daqiqa tavsiya</span>
            <button className="primary" type="submit" disabled={busy || !ready || draft.prompt.trim().length < 12 || draft.answer.trim().length < 25}>
              {busy ? "Tekshirilmoqda…" : "Essayni tekshirish"} <ArrowRight size={17} />
            </button></div>
          {error && <p role="alert" className="form-error">{error}</p>}
        </form>
      </section>
      <aside className="studio-aside">
        {!show ? <section className="study-panel">
          <div className="panel-heading"><div><h2>Tahlil</h2><p>Javobni topshirgach, izohlar shu yerda chiqadi.</p></div><span className="study-skill-icon blue"><FileText size={20} /></span></div>
          <ol className="criterion-preview">{["Task Achievement / Response", "Coherence & Cohesion", "Lexical Resource", "Grammatical Range & Accuracy"].map((name) => <li key={name}><CheckCircle2 size={16} /> {name}</li>)}</ol>
        </section> : <section className="study-panel essay-analysis" aria-live="polite">
          <div className="panel-heading"><div><h2>Tahlil natijasi</h2><p>Matn kuzatuvlari · {tasks[show.task].name}</p></div><span className="study-skill-icon green"><ScanText size={20} /></span></div>
          <div className="essay-stats"><div><strong>{show.result.words}</strong><small>So‘z</small></div><div><strong>{show.result.paragraphs}</strong><small>Paragraf</small></div><div><strong>{show.result.issues.length}</strong><small>Tekshiruv</small></div></div>
          {show.result.gaps > 0 && <p>Minimal hajmgacha {show.result.gaps} so‘z qoldi.</p>}
          {previous && <p>Oldingi versiya {previous.result.words} so‘z va {previous.result.issues.length} tekshiruv, joriy versiya {show.result.words} so‘z va {show.result.issues.length} tekshiruv.</p>}
          <div className="essay-criteria">{show.result.criteria.map((criterion) => <details key={criterion.id}>
            <summary><strong>{criterion.title}</strong><span>{criterion.signal}</span></summary>
            {criterion.evidence && <blockquote lang="en">{criterion.evidence}</blockquote>}
            <ul>{criterion.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          </details>)}</div>
          {show.result.issues.length > 0 && <div className="essay-issues"><h3>Matndagi tekshiriladigan joylar</h3>{show.result.issues.map((item, i) => <article key={i}>
            <strong>{item.title}</strong><blockquote lang="en">{item.quote}</blockquote><p>{item.tip}</p>
          </article>)}</div>}
          <div className="essay-next"><strong>Keyingi tahrir</strong><p>{show.result.nextStep}</p><button className="text-button" type="button" onClick={() => { setDraft({ task: show.task, prompt: show.prompt, answer: show.answer }); editor.current?.focus(); }}>Tahrirga qaytish <ArrowRight size={16} /></button></div>
        </section>}
        {entries.length > 0 && <section className="study-panel"><div className="panel-heading"><div><h2>So‘nggi tekshiruvlar</h2></div><span className="study-skill-icon purple"><BookOpen size={18} /></span></div>
          <div className="essay-history">{entries.slice(0, 5).map((entry) => <button type="button" key={entry.id} className="history-row" onClick={() => setShow(entry)}><span><strong>{entry.prompt.slice(0, 55)}{entry.prompt.length > 55 ? "…" : ""}</strong><small>{entry.result.words} so‘z · {tasks[entry.task].name}</small></span><ArrowRight size={16} /></button>)}</div>
        </section>}
      </aside>
    </div>
  </div>;
}
