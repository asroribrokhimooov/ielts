"use client";

import {
  ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleHelp, Compass,
  Crosshair, Gauge, LayoutDashboard, RotateCcw, TrendingUp, X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { readAssessment, type SavedAssessment } from "../assessment";
import { Brand } from "../brand";

export default function Dashboard() {
  const router = useRouter();
  const [saved, setSaved] = useState<SavedAssessment | null>(null);
  const [filter, setFilter] = useState<"all" | "missed">("all");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const entry = readAssessment();
    if (entry) setSaved(entry);
    else router.replace("/");
  }, [router]);

  if (!saved) return <main className="loading" aria-live="polite">Dashboard yuklanmoqda…</main>;
  const { profile, result } = saved;
  const percent = Math.round((result.correct / result.total) * 100);
  const firstName = profile.name.split(/\s+/)[0];
  const formattedDate = new Intl.DateTimeFormat("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(saved.completedAt));
  const missed = result.total - result.correct;

  function openReview(nextFilter: "all" | "missed") {
    setFilter(nextFilter);
    dialogRef.current?.showModal();
  }

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-bar">
          <Brand />
          <nav aria-label="Dashboard bo‘limlari">
            <a className="dash-nav-active" href="/" aria-current="page"><LayoutDashboard size={16} /> Dashboard</a>
            <a href="#diagnostika"><Gauge size={16} /> Diagnostika</a>
          </nav>
          <div className="avatar" aria-label={profile.name}>{Array.from(firstName)[0]?.toLocaleUpperCase("uz")}</div>
        </div>
      </header>
      <main className="dashboard-content">
        <section className="welcome">
          <div>
            <div className="section-kicker"><Compass size={16} /> SHAXSIY DASHBOARD</div>
            <h1>Salom, {firstName}.</h1>
            <p>Grammatika natijangiz va keyingi qadamingiz.</p>
          </div>
          <a className="secondary retry" href="/onboarding?retry=1"><RotateCcw size={17} /> Yangi variant</a>
        </section>

        <section className="dash-hero" aria-labelledby="hero-title">
          <div className="dash-hero-main">
            <div className="visual-kicker"><span /> DARAJA BAHOSI</div>
            <h2 id="hero-title">Ingliz tili<br />grammatikasi.</h2>
            <p>10 ta savol asosida dastlabki CEFR taxmini.</p>
            <a href="#diagnostika" className="hero-link">Natija tahlili <ArrowDown size={16} /></a>
          </div>
          <div className="level-display">
            <span>{result.level}</span>
            <small>TAXMINIY DARAJA</small>
          </div>
        </section>

        <section className="metrics" aria-label="Test natijasi qisqacha">
          <article className="metric">
            <div className="metric-icon"><Crosshair size={20} /></div>
            <div><p>To‘g‘ri javoblar</p><strong>{result.correct}<span> / {result.total}</span></strong></div>
          </article>
          <article className="metric">
            <div className="metric-icon"><TrendingUp size={20} /></div>
            <div><p>Test aniqligi</p><strong>{percent}<span>%</span></strong></div>
          </article>
          <article className="metric">
            <div className="metric-icon"><BookOpen size={20} /></div>
            <div><p>Qamrab olingan mavzular</p><strong>{result.topics.length}</strong></div>
          </article>
        </section>

        <div id="diagnostika" className="analysis-grid">
          <section className="analysis-card">
            <div className="card-heading">
              <div><h2>Mavzular bo‘yicha natija</h2><p>{formattedDate} · grammatika diagnostikasi</p></div>
              <div className="metric-icon"><Gauge size={20} /></div>
            </div>
            <div className="topic-list">
              {result.topics.map((topic) => (
                <div className="topic" key={topic.topic}>
                  <span>{topic.label}</span>
                  <progress value={topic.correct} max={topic.total} aria-label={topic.label} />
                  <strong>{topic.correct}/{topic.total}</strong>
                </div>
              ))}
            </div>
            <p className="level-reason">{result.levelReason}</p>
            <button type="button" className="text-button" onClick={() => openReview("all")}>Barcha javoblarni ko‘rish <ChevronRight size={17} /></button>
          </section>

          <section className="analysis-card focus-card">
            <div className="card-heading">
              <div className="metric-icon"><Compass size={21} /></div>
            </div>
            <p className="focus-kicker">KEYINGI QADAM</p>
            <h2>{result.focus?.label ?? "Murakkabroq mashqlar"}</h2>
            <p>{result.summary}</p>
            {result.focus && <p className="focus-suggestion">{result.focus.suggestion}</p>}
            <button type="button" className="primary" onClick={() => openReview(missed ? "missed" : "all")}>
              {missed ? "Xatolarni ko‘rib chiqish" : "Javoblarni ko‘rib chiqish"} <ArrowRight size={17} />
            </button>
          </section>
        </div>
      </main>
      <footer className="dash-footer"><Brand /><span>IELTS tayyorgarlik</span></footer>

      <dialog className="review-dialog" ref={dialogRef} aria-labelledby="review-title" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className="review-inner">
          <div className="review-header">
            <div><h2 id="review-title">Javoblar tahlili</h2><p>{result.correct}/{result.total} to‘g‘ri javob</p></div>
            <button type="button" className="icon-button" aria-label="Yopish" onClick={() => dialogRef.current?.close()}><X size={22} /></button>
          </div>
          <div className="review-tabs" aria-label="Javoblarni filtrlash">
            <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Barchasi ({result.total})</button>
            <button type="button" aria-pressed={filter === "missed"} onClick={() => setFilter("missed")}>Xatolar ({missed})</button>
          </div>
          <div className="review-list">
            {result.items.map((item, index) => {
              if (filter === "missed" && item.matched) return null;
              return <article key={item.id}>
                <span className="review-status">{item.matched ? <Check size={17} /> : <CircleHelp size={17} />} {index + 1}-savol</span>
                <h3 lang="en">{item.prompt}</h3>
                {!item.matched && <p>Sizning javobingiz — <strong lang="en">{item.options[item.chosen]}</strong></p>}
                <p>To‘g‘ri javob — <strong lang="en">{item.options[item.answer]}</strong></p>
                <p>{item.explanation}</p>
              </article>;
            })}
            {filter === "missed" && missed === 0 && <p>Barcha javoblaringiz to‘g‘ri.</p>}
          </div>
          <button type="button" className="text-button" onClick={() => dialogRef.current?.close()}><ArrowLeft size={17} /> Dashboardga qaytish</button>
        </div>
      </dialog>
    </div>
  );
}
