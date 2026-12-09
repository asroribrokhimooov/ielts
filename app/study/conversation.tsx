"use client";

import { ArrowRight, AudioLines, MessageCircle, Mic, RotateCcw, Send, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SpeakingRecorder } from "./runner";
import type { Preferences } from "./preferences";
import { studioRequest, type StudioEvent } from "./studio-client";

type Topic = { id: string; label: string };
type Feedback = { words: number; example: boolean; reason: boolean; quote: string; tip: string; issues: { title: string; tip: string; quote: string }[] };
type Response = { question: string; finished: boolean; feedback: Feedback | null };
type Turn = { prompt: string; answer: string; feedback: Feedback | null };
type RecognitionInstance = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((value: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null; start: () => void; abort: () => void;
};
type RecognitionWindow = Window & { SpeechRecognition?: new () => RecognitionInstance; webkitSpeechRecognition?: new () => RecognitionInstance };

export default function Conversation({ prefs, onComplete }: { prefs: Preferences; onComplete: StudioEvent }) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topic, setTopic] = useState("work");
  const [part, setPart] = useState<1 | 2 | 3>(1);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [current, setCurrent] = useState<Response | null>(null);
  const [answer, setAnswer] = useState("");
  const [audio, setAudio] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognition = useRef<RecognitionInstance | null>(null);
  const clip = useRef("");
  const conversationEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const request = new AbortController();
    void studioRequest<{ topics: Topic[] }>("topics", undefined, request.signal)
      .then(({ topics: data }) => { if (!request.signal.aborted) setTopics(data); })
      .catch(() => { if (!request.signal.aborted) setError("Speaking mavzulari yuklanmadi."); });
    return () => {
      request.abort();
      recognition.current?.abort();
      if (clip.current) URL.revokeObjectURL(clip.current);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (turns.length) conversationEnd.current?.scrollIntoView({ behavior: prefs.reducedMotion ? "instant" : "smooth", block: "nearest" });
  }, [turns.length, prefs.reducedMotion]);

  function say(text: string) {
    if (!("speechSynthesis" in window)) return;
    const phrase = new SpeechSynthesisUtterance(text);
    phrase.lang = "en-GB";
    phrase.rate = prefs.voiceSpeed;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(phrase);
  }

  function resetAudio() {
    if (clip.current) URL.revokeObjectURL(clip.current);
    clip.current = "";
    setAudio("");
  }

  async function start() {
    setBusy(true);
    setError("");
    try {
      const response = await studioRequest<Response>("speaking", { topic, part });
      setCurrent(response);
      setTurns([]);
      setAnswer("");
      resetAudio();
      if (prefs.autoplay) say(response.question);
    } catch {
      setError("Suhbatni boshlashda xato. Qayta urinib ko‘ring.");
    } finally { setBusy(false); }
  }

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!current || current.finished || busy || !answer.trim()) return;
    setBusy(true);
    setError("");
    try {
      const response = await studioRequest<Response>("speaking", { topic, part, round: turns.length + 1, answer });
      const nextTurns = [...turns, { prompt: current.question, answer: answer.trim(), feedback: response.feedback }];
      setTurns(nextTurns);
      setAnswer("");
      resetAudio();
      setCurrent(response);
      if (prefs.autoplay) say(response.question);
      if (response.finished) onComplete("speaking", `Part ${part} · ${nextTurns.length} javob tahlil qilindi.`);
    } catch {
      setError("Javob yuborilmadi. Qayta urinib ko‘ring.");
    } finally { setBusy(false); }
  }

  function dictate() {
    if (listening) {
      recognition.current?.abort();
      setListening(false);
      return;
    }
    const browser = window as RecognitionWindow;
    const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Recognition) { setError("Bu brauzerda nutqni matnga aylantirish mavjud emas. Ovoz yozib, javob matnini kiriting."); return; }
    try {
      const recognizer = new Recognition();
      recognition.current = recognizer;
      recognizer.lang = "en-GB";
      recognizer.continuous = false;
      recognizer.interimResults = false;
      recognizer.onresult = (event) => {
        const text = Array.from(event.results).map((alternatives) => alternatives[0].transcript).join(" ");
        setAnswer((draft) => `${draft} ${text}`.trim().slice(0, 6500));
      };
      recognizer.onerror = () => { setListening(false); setError("Nutqni matnga aylantirib bo‘lmadi. Mikrofon ruxsatini tekshiring yoki yozma javob kiriting."); };
      recognizer.onend = () => setListening(false);
      setError("");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      recognizer.start();
      setListening(true);
    } catch { setError("Brauzer nutq xizmatini ishga tushira olmadi."); }
  }

  return <div className="studio-layout">
    <div className="studio-banner speaking-banner"><span className="study-skill-icon purple"><AudioLines size={24} /></span>
      <div><h2>Javobingizni rivojlantiring</h2><p>Inglizcha javob bering. Suhbat davomida savollar va qisqa tavsiyalar olasiz.</p></div><span className="studio-banner-tag">Speaking Studio</span></div>
    <div className="studio-grid conversation-grid">
      <section className="study-panel conversation-panel">
        <div className="panel-heading"><div><h2>Suhbat</h2><p>IELTS Speaking · Part {part}</p></div><span className="study-skill-icon purple"><MessageCircle size={20} /></span></div>
        {!current ? <div className="conversation-empty"><span className="study-skill-icon purple"><Mic size={23} /></span><h3>Mavzuni tanlang va suhbatni boshlang</h3><p>Coach savolini o‘qiydi yoki matn sifatida ko‘rsatadi.</p></div> : <>
          <div className="conversation-messages" aria-live="polite">
            {turns.map((item, index) => <div className="chat-turn" key={index}>
              <p className="chat-bubble" lang="en">{item.prompt}</p><p className="chat-bubble answer" lang="en">{item.answer}</p>
              {item.feedback && <details className="chat-feedback"><summary>Javob izohi · {item.feedback.words} so‘z</summary><p>{item.feedback.tip}</p>
                {item.feedback.issues.map((issue, i) => <p key={i}><strong lang="en">{issue.quote}</strong> — {issue.tip}</p>)}
              </details>}
            </div>)}
            <div className="chat-question"><p className="chat-bubble" lang="en">{current.question}</p><button className="icon-button" type="button" aria-label="Savolni tinglash" onClick={() => say(current.question)}><Volume2 size={18} /></button></div>
            <div ref={conversationEnd} />
          </div>
          {current.finished ? <div className="conversation-finish"><strong>{turns.length} javob yakunlandi</strong><p>{turns.filter(({ feedback }) => feedback?.example).length} ta javobda misol, {turns.filter(({ feedback }) => feedback?.reason).length} tasida sabab iborasi ishlatildi.</p>
            <button className="secondary" type="button" onClick={() => {
              setCurrent(null);
              if ("speechSynthesis" in window) window.speechSynthesis.cancel();
            }}><RotateCcw size={16} /> Yangi suhbat</button></div> :
            <form className="chat-form" onSubmit={next}>
              <label>Inglizcha javob<textarea lang="en" value={answer} rows={3} maxLength={6500} onChange={(event) => setAnswer(event.target.value)} placeholder="Type or dictate your answer…" /></label>
              <div className="chat-tools"><button className="secondary" type="button" onClick={dictate} disabled={busy}><Mic size={17} /> {listening ? "Diktovkani to‘xtatish" : "Nutqni matnga aylantirish"}</button>
                <button className="primary" type="submit" disabled={busy || answer.trim().length < 2}>{busy ? "Yuborilmoqda…" : "Javob yuborish"} <Send size={17} /></button></div>
              <small className="speech-hint">Diktovka brauzerning nutq xizmatidan foydalanadi.</small>
              <SpeakingRecorder key={turns.length} part={part} url={audio} onCapture={(blob) => {
                resetAudio();
                clip.current = URL.createObjectURL(blob);
                setAudio(clip.current);
              }} />
            </form>}
        </>}
        {error && <p role="alert" className="form-error">{error}</p>}
      </section>
      <aside className="studio-aside">
        <section className="study-panel studio-form"><h2>Suhbat sozlamalari</h2>
          <label>Mavzu<select value={topic} disabled={Boolean(current) || busy} onChange={(event) => setTopic(event.target.value)}>
            {topics.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <label>Qism<select value={part} disabled={Boolean(current) || busy} onChange={(event) => setPart(Number(event.target.value) as typeof part)}>
            <option value={1}>Part 1 · Kundalik savollar</option><option value={2}>Part 2 · Uzoq javob</option><option value={3}>Part 3 · Munozara</option>
          </select></label>
          <p>{part === 2 ? "Tayyorlanish uchun 1 daqiqa. Javob uchun 2 daqiqa." : part === 3 ? "Fikringizni asoslang va boshqa nuqtai nazarni ham ko‘rib chiqing." : "To‘liq gap bilan javob bering va qisqa misol qo‘shing."}</p>
          {!current && <button className="primary" type="button" disabled={busy || !topics.length} onClick={() => void start()}>{busy ? "Yuklanmoqda…" : "Suhbatni boshlash"} <ArrowRight size={17} /></button>}
        </section>
        <section className="study-panel"><h2>Javobni rivojlantiring</h2><p>Fikr bildiring, sababini ayting, misol keltiring. So‘ng javobni tinglab, pauza va talaffuzingizni kuzating.</p></section>
      </aside>
    </div>
  </div>;
}
