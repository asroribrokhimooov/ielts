"use client";

import { ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Compass, LockKeyhole, Mountain, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { type Attempt, type Profile, type Result, postAssessment, readAssessment, storageKey } from "../assessment";
import { Brand } from "../brand";

const experiences = ["Endi boshladim", "1 yildan kam", "1–3 yil", "3 yildan ko‘p"];
const labels = ["A", "B", "C", "D"];

export default function Onboarding() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({ name: "", year: "", experience: "" });
  const [hasResult, setHasResult] = useState(false);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const year = new Date().getFullYear();

  useEffect(() => {
    const saved = readAssessment();
    if (saved) {
      setProfile(saved.profile);
      setHasResult(true);
      if (new URLSearchParams(window.location.search).get("retry") !== "1") router.replace("/diagnostika");
    }
  }, [router]);

  useEffect(() => {
    if (attempt) headingRef.current?.focus();
  }, [attempt, questionIndex]);

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const birthYear = Number(profile.year);
    if (!profile.name.trim() || !/^\d{4}$/.test(profile.year) || birthYear < 1900 || birthYear > year || !profile.experience) {
      setError("Ismingizni, to‘g‘ri tug‘ilgan yilni va tajribangizni kiriting.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const previousIds = [...new Set([
        ...(attempt?.questions.map(({ id }) => id) ?? []),
        ...(readAssessment()?.result.items.map(({ id }) => id) ?? []),
      ])];
      const next = await postAssessment<Attempt>("start", { previousIds });
      setAnswers([]);
      setQuestionIndex(0);
      setExpired(false);
      setAttempt(next);
    } catch {
      setError("Testni yuklab bo‘lmadi. Qayta urinib ko‘ring.");
    } finally {
      setBusy(false);
    }
  }

  async function nextQuestion() {
    if (!attempt || answers[questionIndex] === undefined) return;
    if (questionIndex < attempt.questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await postAssessment<Result>("finish", { token: attempt.token, answers });
      localStorage.setItem(storageKey, JSON.stringify({
        profile: { ...profile, name: profile.name.trim() }, result, completedAt: new Date().toISOString(),
      }));
      router.replace("/diagnostika");
    } catch (cause) {
      if (cause instanceof Error && cause.message === "400") {
        setExpired(true);
        setError("Test sessiyasi yakunlangan. Yangi variantni boshlang.");
      } else {
        setError("Natijani saqlab bo‘lmadi. Qayta urinib ko‘ring.");
      }
      setBusy(false);
    }
  }

  const question = attempt?.questions[questionIndex];
  const showTest = Boolean(question && !expired);
  return (
    <div className="onboarding">
      <header className="topbar">
        <Brand />
        {hasResult ? <a className="top-label" href="/">Dashboard <ArrowRight size={16} /></a>
          : <span className="top-label"><Compass size={17} /> IELTS tayyorgarlik</span>}
      </header>
      <main className="onboarding-grid">
        <section className="form-side">
          <div className="form-wrap">
            <div className="stepper" aria-label="Onboarding jarayoni">
              <span className={!showTest ? "current" : "done"}>{showTest ? <Check size={14} /> : "1"}</span>
              <span className={!showTest ? "active-label" : ""}>Profil</span><i />
              <span className={showTest ? "current" : ""}>2</span>
              <span className={showTest ? "active-label" : ""}>Diagnostika</span>
            </div>
            {showTest && question && attempt ? (
              <div className="test-form">
                <div className="section-kicker"><BookOpen size={15} /> Grammatika</div>
                <h1 ref={headingRef} tabIndex={-1}>Grammatika<br />diagnostikasi.</h1>
                <div className="question-progress"><span>{questionIndex + 1} / {attempt.questions.length} savol</span><span>{Math.round(((questionIndex + 1) / attempt.questions.length) * 100)}%</span></div>
                <progress value={questionIndex + 1} max={attempt.questions.length} aria-label="Test jarayoni" />
                <fieldset className="options">
                  <legend lang="en">{question.prompt}</legend>
                  {question.options.map((option, index) => (
                    <label className="option" key={option}>
                      <input type="radio" name="answer" value={index} checked={answers[questionIndex] === index}
                        onChange={() => setAnswers((current) => { const updated = [...current]; updated[questionIndex] = index; return updated; })} />
                      <span className="option-letter">{labels[index]}</span><span lang="en">{option}</span>
                    </label>
                  ))}
                </fieldset>
                {error && <p className="form-error" role="alert">{error}</p>}
                <div className="test-actions">
                  <button className="secondary" type="button" disabled={busy} onClick={() => {
                    setError("");
                    if (questionIndex > 0) setQuestionIndex(questionIndex - 1);
                    else setAttempt(null);
                  }}><ArrowLeft size={17} /> Ortga</button>
                  <button className="primary" type="button" onClick={nextQuestion} disabled={busy || answers[questionIndex] === undefined}>
                    {busy ? "Baholanmoqda…" : questionIndex === attempt.questions.length - 1 ? "Natijani ko‘rish" : "Keyingi savol"} <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="section-kicker"><UserRound size={15} /> Siz haqingizda</div>
                <h1>Tayyorgarlikni<br />boshlaymiz.</h1>
                <p className="intro">Bir nechta savolga javob bering, so‘ng ingliz tili grammatikasidan darajangizni sinab ko‘ring.</p>
                <form className="profile-form" onSubmit={start}>
                  <div className="field-row">
                    <label>Ismingiz<input name="name" required autoComplete="given-name" placeholder="Masalan, Aziz" maxLength={50} value={profile.name}
                      onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
                    <label>Tug‘ilgan yilingiz<input name="year" required inputMode="numeric" autoComplete="bday-year" placeholder="2005" maxLength={4} value={profile.year}
                      onChange={(event) => setProfile({ ...profile, year: event.target.value })} /></label>
                  </div>
                  <fieldset className="experience">
                    <legend>Qancha vaqtdan beri ingliz tilini o‘rganyapsiz?</legend>
                    <div className="chip-grid">{experiences.map((item) => (
                      <label className="chip" key={item}><input type="radio" required name="experience" value={item} checked={profile.experience === item}
                        onChange={() => setProfile({ ...profile, experience: item })} /><span>{item}</span></label>
                    ))}</div>
                  </fieldset>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="primary full" disabled={busy}>{busy ? "Test yuklanmoqda…" : "Diagnostikani boshlash"} <ArrowRight size={19} /></button>
                  <p className="privacy"><LockKeyhole size={14} /> Boshlash uchun akkaunt kerak emas</p>
                </form>
              </>
            )}
          </div>
        </section>
        <aside className="visual-panel">
          <div className="visual-icon"><Mountain size={24} strokeWidth={1.7} aria-hidden="true" /></div>
          <div className="visual-caption">
            <div className="visual-kicker"><span /> INGLIZ TILI DIAGNOSTIKASI</div>
            <p>Darajangizni<br />bilib oling.</p>
            <div className="visual-meta"><span><BookOpen size={16} /> 10 ta savol</span><span><Clock3 size={16} /> Taxminan 5 daqiqa</span></div>
          </div>
          <ArrowDownRight className="visual-arrow" size={31} strokeWidth={1.4} aria-hidden="true" />
        </aside>
      </main>
    </div>
  );
}
