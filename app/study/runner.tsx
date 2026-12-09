"use client";

import { ArrowLeft, ArrowRight, Bookmark, Check, Clock3, Headphones, Mic, Play, Square, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { modeName, rubricLabels, skillInfo, studyPost, type Exercise, type Session, type Skill, type StudyResult } from "./model";
import { loadClips, storeClip } from "./audio-store";
import PromptContent from "./prompt-content";
import { fmtQuestion } from "./study-labels";
import { resumeKey, type Playback, type Resume } from "./progress";

const timedMinutes: Record<Skill, number> = { listening: 8, reading: 20, writing: 60, speaking: 14 };
const mockMinutes: Record<Skill, number> = { listening: 30, reading: 60, writing: 60, speaking: 14 };
const rubricNotes = {
  writing: ["Savolning barcha qismlari yoritildimi?", "Fikrlar ketma-ketligi o‘quvchiga tushunarlimi?", "So‘zlar va birikmalar kontekstga mosmi?", "Turli gap tuzilmalari aniq qo‘llanganmi?"],
  speaking: ["Javob izchil va uzilishlarsiz davom etdimi?", "Fikrni aniqroq aytish uchun qayta ifodaladingizmi?", "Murakkab gaplarda ham aniqlik saqlandimi?", "Urg‘u va ohang tinglovchiga tushunarlimi?"],
};

function timeLabel(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, "0");
  const remainder = String(seconds % 60).padStart(2, "0");
  return hours ? `${hours}:${minutes}:${remainder}` : `${minutes}:${remainder}`;
}

export function SpeakingRecorder({ url, onCapture, part, onBusy }: { url?: string; onCapture: (audio: Blob) => void; part: number; onBusy?: (busy: boolean) => void }) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const alive = useRef(false);
  const [status, setStatus] = useState<"idle" | "request" | "recording">("idle");
  const [message, setMessage] = useState("");
  const [timer, setTimer] = useState<number | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (timer === null) return;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((timer - Date.now()) / 1000));
      setTimerSeconds(remaining);
      if (remaining) return;
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      setPreparing(false);
      setTimer(null);
    };
    update();
    const id = window.setInterval(update, 250);
    return () => window.clearInterval(id);
  }, [timer]);

  async function begin() {
    setMessage("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMessage("Ovoz yozish uchun mikrofonni qo‘llaydigan brauzerni oching.");
      return;
    }
    setStatus("request");
    onBusy?.(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (alive.current) {
          if (chunks.length) onCapture(new Blob(chunks, { type: recorder.mimeType }));
          setTimer(null);
          setStatus("idle");
          onBusy?.(false);
        }
      };
      recorder.start();
      setPreparing(false);
      setTimer(Date.now() + (part === 2 ? 2 : 5) * 60_000);
      setStatus("recording");
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      setStatus("idle");
      onBusy?.(false);
      setMessage("Ovoz yozish uchun brauzerda mikrofonga ruxsat bering.");
    }
  }

  return <div className="recorder">
    {part === 2 && status === "idle" && <button className="secondary" type="button" disabled={preparing} onClick={() => {
      setPreparing(true);
      setTimer(Date.now() + 60_000);
    }}><Clock3 size={16} /> {preparing ? `Tayyorlanish ${timeLabel(timerSeconds)}` : "Tayyorgarlik taymeri"}</button>}
    <button className="secondary" type="button" onClick={() => status === "recording" ? recorderRef.current?.stop() : void begin()} disabled={status === "request"}>
      {status === "recording" ? <Square size={15} /> : <Mic size={17} />}
      {status === "recording" ? "Yozishni to‘xtatish" : status === "request" ? "Mikrofon kutilmoqda…" : url ? "Qayta yozish" : "Ovoz yozish"}
    </button>
    {status === "recording" && <span className="runner-timer"><Clock3 size={16} />{timeLabel(timerSeconds)}</span>}
    {url && <audio controls src={url} aria-label="Yozilgan javob" />}
    {message && <p role="alert">{message}</p>}
  </div>;
}

function ListeningPlayer({ exercise, strict, playback, onProgress }: {
  exercise: Exercise; strict: boolean; playback?: Playback; onProgress: (playback: Playback) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const lastPosition = useRef(playback?.position ?? 0);
  const finished = Boolean(playback?.finished);
  return <div className="listening-box">
    <span className="study-skill-icon blue"><Headphones size={22} /></span>
    <div><strong>Audio yozuv</strong><p>{strict ? "Sinov rejimida audio bir marta tinglanadi." : "Audioni pauza qiling yoki qayta tinglang."}</p></div>
    <audio ref={audio} controls={!strict} preload="metadata" src={exercise.audio}
      onTimeUpdate={(event) => {
        const position = event.currentTarget.currentTime;
        if (strict && position >= lastPosition.current + 1) {
          lastPosition.current = position;
          onProgress({ position, finished: false });
        }
      }}
      onEnded={() => { setPlaying(false); if (strict) onProgress({ position: lastPosition.current, finished: true }); }}
      aria-label={exercise.title} />
    {strict && <button type="button" className="secondary" disabled={playing || finished} onClick={() => {
      const player = audio.current;
      if (!player) return;
      if (lastPosition.current) player.currentTime = lastPosition.current;
      void player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }}><Play size={16} /> {finished ? "Audio yakunlandi" : playing ? "Ijro etilmoqda" : playback?.position ? "Davom ettirish" : "Tinglash"}</button>}
  </div>;
}

export default function Runner({ session, initialDrafts, resumed, onClose, onFinish }: {
  session: Session; initialDrafts: Record<string, string>; resumed: Resume | null;
  onClose: (snapshot: Resume | null) => void; onFinish: (result: StudyResult) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(resumed?.index ?? 0);
  const [speakingPart, setSpeakingPart] = useState(resumed?.speakingPart ?? 0);
  const [recordingActive, setRecordingActive] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>(resumed?.answers ?? {});
  const [drafts, setDrafts] = useState(resumed?.drafts ?? initialDrafts);
  const [ratings, setRatings] = useState<Partial<Record<"writing" | "speaking", string[]>>>(resumed?.ratings ?? {});
  const [flags, setFlags] = useState(resumed?.flags ?? []);
  const [audio, setAudio] = useState(resumed?.audio ?? {});
  const [startedAt] = useState(resumed?.startedAt ?? Date.now());
  const [saveIssue, setSaveIssue] = useState(false);
  const recordingId = session.token.split(".")[1];
  const [recordings, setRecordings] = useState<Record<string, string>>({});
  const recordingsRef = useRef<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [issue, setIssue] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);
  const [deadline, setDeadline] = useState(() => resumed ? resumed.deadline : session.mode === "practice" ? null :
    Date.now() + (session.mode === "mock" ? mockMinutes : timedMinutes)[session.exercises[0].skill] * 60_000);
  const [seconds, setSeconds] = useState<number | null>(() => deadline === null ? null : Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  const exercise = session.exercises[index];
  const timedOut = seconds === 0;
  const info = skillInfo[exercise.skill];
  const SkillIcon = info.icon;
  const last = index === session.exercises.length - 1;
  const sequentialSpeaking = session.mode === "mock" && exercise.skill === "speaking";
  const moreSpeaking = sequentialSpeaking && speakingPart + 1 < (exercise.prompts?.length ?? 0);
  const canGoBack = index > 0 && (session.mode !== "mock" || (exercise.skill === "reading" && session.exercises[index - 1].skill === "reading"));
  const answered = exercise.questions.filter((question) => answers[question.id]?.trim()).length;

  const snapshot = useCallback((): Resume => ({
    session, index, answers, drafts, ratings, flags, audio, deadline, startedAt, speakingPart,
  }), [answers, audio, deadline, drafts, flags, index, ratings, session, speakingPart, startedAt]);

  useEffect(() => {
    try {
      localStorage.setItem(resumeKey, JSON.stringify(snapshot()));
    } catch {
      setSaveIssue(true);
    }
  }, [snapshot]);

  useEffect(() => {
    let active = true;
    if (resumed) void loadClips(recordingId).then((items) => {
      if (!active) return;
      const restored = Object.fromEntries(items.filter(({ id }) => !recordingsRef.current[id]).map(({ id, blob }) => [id, URL.createObjectURL(blob)]));
      recordingsRef.current = { ...recordingsRef.current, ...restored };
      setRecordings(recordingsRef.current);
    }).catch(() => {});
    return () => { active = false; };
  }, [recordingId, resumed]);

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => {
      node?.close();
      Object.values(recordingsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [deadline]);

  const submit = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setIssue("");
    const completeRatings = Object.fromEntries(Object.entries(ratings)
      .filter(([, values]) => values.length === 4 && values.every((value) => value !== ""))
      .map(([skill, values]) => [skill, values.map(Number)]));
    try {
      const result = await studyPost<Omit<StudyResult, "id" | "date" | "skills">>("finish", {
        token: session.token, answers, drafts, ratings: completeRatings,
      });
      onFinish({ ...result, id: crypto.randomUUID(), date: new Date().toISOString(), duration: Math.min(164, Math.max(1, Math.round((Date.now() - startedAt) / 60_000))), skills: [...new Set(session.exercises.map(({ skill }) => skill))],
        recordingId: Object.keys(recordingsRef.current).length ? recordingId : undefined, flags });
    } catch (error) {
      setIssue(error instanceof Error && error.message === "400" ? "Bu sessiya tugagan. Yangi variantni boshlang." : "Natijani yuklab bo‘lmadi. Yana urinib ko‘ring.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [answers, drafts, flags, onFinish, ratings, recordingId, session, startedAt]);

  const openPart = useCallback((next: number, phaseEnd = Date.now()) => {
    const nextSkill = session.exercises[next].skill;
    if (session.mode === "mock" && nextSkill !== exercise.skill) {
      const nextSeconds = mockMinutes[nextSkill] * 60;
      setSeconds(Math.max(0, Math.ceil((phaseEnd + nextSeconds * 1000 - Date.now()) / 1000)));
      setDeadline(phaseEnd + nextSeconds * 1000);
    }
    setIndex(next);
    setIssue("");
    dialog.current?.scrollTo({ top: 0 });
  }, [exercise.skill, session]);

  const expiredDeadline = useRef<number | null>(null);
  useEffect(() => {
    if (!timedOut || expiredDeadline.current === deadline) return;
    expiredDeadline.current = deadline;
    const nextSection = session.mode === "mock"
      ? session.exercises.findIndex((item, i) => i > index && item.skill !== exercise.skill)
      : -1;
    if (nextSection >= 0) openPart(nextSection, deadline ?? Date.now());
    else void submit();
  }, [deadline, exercise.skill, index, openPart, session, submit, timedOut]);

  function saveRecording(key: string, blob: Blob) {
    const url = URL.createObjectURL(blob);
    void storeClip(recordingId, key, blob).catch(() => setSaveIssue(true));
    const previous = recordingsRef.current[key];
    if (previous) URL.revokeObjectURL(previous);
    recordingsRef.current = { ...recordingsRef.current, [key]: url };
    setRecordings(recordingsRef.current);
  }

  return <dialog ref={dialog} className={`study-dialog runner-dialog ${exercise.skill === "reading" ? "reading-runner" : ""}`} aria-labelledby="runner-title" onCancel={(event) => {
    event.preventDefault();
    if (!busy) setConfirmClose(true);
  }}>
    <div className="study-dialog-inner">
      <header className="runner-head">
        <div className="runner-label"><span className={`study-skill-icon ${info.tone}`}><SkillIcon size={22} /></span><div><span>{modeName[session.mode]}</span><strong>{info.name}</strong></div></div>
        {seconds !== null && <span className={`runner-timer ${seconds < 60 ? "time-low" : ""}`}><Clock3 size={17} /> {timeLabel(seconds)}</span>}
        <button type="button" className="icon-button" aria-label="Mashqni yopish" disabled={busy} onClick={() => setConfirmClose(true)}><X size={22} /></button>
      </header>
      {confirmClose && <div className="runner-confirm" role="alert">
        <strong>Mashqni tugatmasdan chiqasizmi?</strong>
        <div><button type="button" className="secondary" onClick={() => setConfirmClose(false)}>Davom etish</button><button type="button" className="secondary" onClick={() => onClose(null)}>Bekor qilish</button><button type="button" className="primary" onClick={() => onClose(snapshot())}>Saqlab chiqish</button></div>
      </div>}
      <h2 id="runner-title" lang="en">{exercise.title}</h2>
      <div className="runner-progress"><progress value={index + 1} max={session.exercises.length} aria-label="Mashq jarayoni" /><span>{index + 1}/{session.exercises.length} qism</span></div>
      {sequentialSpeaking && <p aria-live="polite">Speaking Part {speakingPart + 1} / {exercise.prompts?.length}</p>}
      {saveIssue && <p className="form-error" role="alert">Brauzerda mashq nusxasini saqlab bo‘lmadi.</p>}
      {exercise.audio && <ListeningPlayer key={exercise.id} exercise={exercise} strict={session.mode === "mock"} playback={audio[exercise.id]} onProgress={(value) => setAudio((state) => ({ ...state, [exercise.id]: value }))} />}
      <div className={exercise.skill === "reading" ? "reading-layout" : "exercise-layout"}>
      {exercise.source && <div className={exercise.skill === "reading" ? "passage" : "exercise-source"} lang="en">{exercise.source.split("\n\n").map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}
      <fieldset disabled={busy || timedOut} className="runner-fields">
        {exercise.questions.length > 0 && <div className="runner-questions">
          <p>{answered}/{exercise.questions.length} javob · {exercise.questions.filter(({ id }) => flags.includes(id)).length} belgilangan</p>
          <nav className="question-map" aria-label="Savolga o‘tish">{exercise.questions.map(({ id }, i) => <button key={id} type="button"
            className={`${answers[id]?.trim() ? "has-answer" : ""} ${flags.includes(id) ? "has-flag" : ""}`}
            aria-label={`${i + 1}-savol${flags.includes(id) ? ", belgilangan" : ""}`}
            onClick={() => {
              const reduced = Boolean(dialog.current?.closest('[data-reduced="true"]')) || matchMedia("(prefers-reduced-motion: reduce)").matches;
              document.getElementById(`question-${id}`)?.scrollIntoView({ block: "center", behavior: reduced ? "instant" : "smooth" });
            }}>{i + 1}</button>)}</nav>
          {exercise.questions.map((question, i) => <div className="runner-question" key={question.id} id={`question-${question.id}`}>
            <div className="question-type-row"><span>{fmtQuestion(question)}</span><button type="button" aria-pressed={flags.includes(question.id)} aria-label={`${i + 1}-savolni belgilash`} onClick={() => {
              setFlags((items) => items.includes(question.id) ? items.filter((item) => item !== question.id) : [...items, question.id]);
            }}><Bookmark size={15} /></button></div>
            {question.options ? <fieldset className="study-options"><legend lang="en">{i + 1}. {question.prompt}</legend>
              {question.options.map((option) => <label className="chip" key={option} lang="en"><input type="radio" name={question.id} checked={answers[question.id] === option} onChange={() => setAnswers({ ...answers, [question.id]: option })} /><span>{option}</span></label>)}
            </fieldset> : <label lang="en">{i + 1}. {question.prompt}<input maxLength={150} placeholder="Your answer" value={answers[question.id] ?? ""} onChange={(event) => setAnswers({ ...answers, [question.id]: event.target.value })} /></label>}
          </div>)}
        </div>}
        {exercise.prompts?.map((prompt, i) => {
          if (sequentialSpeaking && i !== speakingPart) return null;
          const key = `${exercise.id}-${i}`;
          const draft = drafts[key] ?? "";
          return <section className="writing-task" key={key}>
            <h3>{prompt.title}</h3><PromptContent text={prompt.text} />
            {exercise.skill === "writing" ? <>
              <textarea aria-label={`${prompt.title} javobi`} value={draft} maxLength={18000} onChange={(event) => setDrafts({ ...drafts, [key]: event.target.value })} placeholder="Write your answer in English…" />
              <small>{draft.trim() ? draft.trim().split(/\s+/).length : 0} so‘z · Kamida {prompt.words} so‘z · {prompt.minutes} daqiqa</small>
            </> : <SpeakingRecorder part={i + 1} url={recordings[key]} onCapture={(blob) => saveRecording(key, blob)} onBusy={sequentialSpeaking ? setRecordingActive : undefined} />}
          </section>;
        })}
        {(exercise.skill === "writing" || exercise.skill === "speaking") && !moreSpeaking && (() => {
          const skill = exercise.skill;
          return <details className="rubric-rating">
            <summary>Mezonlar bo‘yicha o‘z bahongizni kiriting (ixtiyoriy)</summary>
            <p>To‘rtta mezonni to‘ldirsangiz, o‘z bahongiz natijada ko‘rinadi.</p>
            {rubricLabels[skill].map((criterion, criterionIndex) => <label key={criterion}><span>{criterion}<small>{rubricNotes[skill][criterionIndex]}</small></span>
              <select value={ratings[skill]?.[criterionIndex] ?? ""} onChange={(event) => {
                const values = [...(ratings[skill] ?? ["", "", "", ""])];
                values[criterionIndex] = event.target.value;
                setRatings({ ...ratings, [skill]: values });
              }}><option value="">—</option>{Array.from({ length: 19 }, (_, i) => <option key={i} value={i / 2}>{(i / 2).toFixed(1)}</option>)}</select>
            </label>)}
          </details>;
        })()}
      </fieldset>
      </div>
      {issue && <p className="form-error" role="alert">{issue}</p>}
      <footer className="runner-footer">
        {canGoBack ? <button className="secondary" type="button" onClick={() => openPart(index - 1)} disabled={busy || timedOut}><ArrowLeft size={16} /> Ortga</button> : <span />}
        {moreSpeaking && !timedOut ? <button className="primary" type="button" disabled={recordingActive} onClick={() => {
          setSpeakingPart(speakingPart + 1);
          dialog.current?.scrollTo({ top: 0 });
        }}>Keyingi Speaking qismi <ArrowRight size={18} /></button>
          : last || timedOut ? <button className="primary" type="button" disabled={busy || recordingActive} onClick={() => void submit()}>{busy ? "Hisoblanmoqda…" : "Yakunlash"} <Check size={18} /></button>
          : <button className="primary" type="button" onClick={() => openPart(index + 1)}>Keyingi qism <ArrowRight size={18} /></button>}
      </footer>
    </div>
  </dialog>;
}
