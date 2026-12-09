"use client";

import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Bell, BookOpen, CalendarDays, Check, ChevronRight, ClipboardCheck,
  Clock3, Compass, FileText, Flame, ListChecks, Mic, Play, Settings2, Target, TrendingUp, X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Brand } from "../brand";
import { readAssessment } from "../assessment";
import GoalForm from "./goal";
import Runner from "./runner";
import Analytics from "./analytics";
import AudioReview from "./audio-review";
import { removeClips } from "./audio-store";
import Conversation from "./conversation";
import Essay from "./essay";
import NotificationCenter, { useNotificationCenter } from "./notification-center";
import OfficialLibrary from "./official-library";
import { defaultPreferences, loadPreferences, savePreferences, type Preferences } from "./preferences";
import Settings from "./settings";
import type { StudioEvent } from "./studio-client";
import Library from "./library";
import ReviewDrill from "./review-drill";
import { countWeek, getResume, isReviewDue, resumeKey, type Resume } from "./progress";
import { fmtQuestion } from "./study-labels";
import {
  currentBands, dayKey, daysTo, defaultGoal, defaultPlan, initial, legacyStorage, modeName, moduleName, rubricLabels, shortDate, skillInfo,
  skills, storage, streakCount, studyPost, type Goal, type History, type Mode, type Module, type PlanItem,
  type Review, type ReviewSchedule, type Session, type Skill, type StudyResult,
} from "./model";

const navigation = [
  { id: "today", name: "Bugun", path: "/", icon: Compass },
  { id: "practice", name: "Mashqlar", path: "/mashqlar", icon: BookOpen },
  { id: "mock", name: "Mock testlar", path: "/mock-testlar", icon: ClipboardCheck },
  { id: "essay", name: "Essay Check", path: "/essay-check", icon: FileText },
  { id: "conversation", name: "Speaking Coach", path: "/speaking-coach", icon: Mic },
  { id: "mistakes", name: "Xatolar daftari", path: "/xatolar", icon: ListChecks },
  { id: "results", name: "Natijalar", path: "/natijalar", icon: TrendingUp },
  { id: "settings", name: "Sozlamalar", path: "/sozlamalar", icon: Settings2 },
] as const;
type Section = typeof navigation[number]["id"];

const pageTitles = {
  today: ["O‘qish yo‘lingiz", "Har bir mashq maqsadingizga yaqinlashtiradi."],
  practice: ["Mashqlar", "Ko‘nikmani tanlang va uni yangi topshiriqda sinab ko‘ring."],
  mock: ["Mock testlar", "IELTS uchun vaqt bilan, yangi variantda tayyorlaning."],
  mistakes: ["Xatolar daftari", "Avvalgi javoblaringizni tekshiring va qiyin ko‘nikmalarni takrorlang."],
  results: ["Natijalar", "Bandlar, mashqlar tarixi va maqsadingizgacha bo‘lgan yo‘l."],
  settings: ["Sozlamalar", "Tayyorgarlik rejangiz va Edvex ish uslubini moslang."],
  essay: ["Essay Check", "IELTS Writing javobingizni to‘rtta mezon bo‘yicha tahlil qiling."],
  conversation: ["Speaking Coach", "Ingliz tilida suhbatlashing va javoblaringizni rivojlantiring."],
};

function SkillIcon({ skill, size = 20 }: { skill: Skill; size?: number }) {
  const info = skillInfo[skill];
  const Icon = info.icon;
  return <span className={`study-skill-icon ${info.tone}`}><Icon size={size} strokeWidth={1.9} /></span>;
}

function ReviewItem({ item, action }: { item: Review; action?: React.ReactNode }) {
  return <article className="review-item">
    <div className="review-item-title"><span>{skillInfo[item.skill].name} · {item.title}</span>{item.matched && <Check size={16} />}</div>
    <h3 lang="en">{item.prompt}</h3>
    {!item.matched && <p>Sizning javobingiz — <strong lang="en">{item.submitted || "—"}</strong></p>}
    <p>To‘g‘ri javob — <strong lang="en">{item.answers[0]}</strong></p>
    <p lang="en">{item.explanation}</p>
    {action}
  </article>;
}

function ResultDetail({ result, onClose, onRevise }: { result: StudyResult; onClose: () => void; onRevise: () => void }) {
  const [filter, setFilter] = useState<"all" | "missed" | "flagged">("all");
  const types = new Map<string, { total: number; correct: number }>();
  for (const item of result.items) {
    const name = fmtQuestion(item);
    const count = types.get(name) ?? { total: 0, correct: 0 };
    types.set(name, { total: count.total + 1, correct: count.correct + Number(item.matched) });
  }
  const displayed = result.items.filter((item) => filter === "all" || (filter === "missed" ? !item.matched : result.flags?.includes(item.id)));
  return <div className="study-result" aria-label="Mashq natijasi">
    <div className="study-result-heading">
      <div><h2>Mashq natijasi</h2><p>{modeName[result.mode]} · {moduleName[result.module]} · {shortDate(result.date)}</p></div>
      <button type="button" className="icon-button" aria-label="Natijani yopish" onClick={onClose}><X size={20} /></button>
    </div>
    {result.overall !== null && <div className="result-overall"><Target size={22} /> Overall taxmin <strong>{result.overall.toFixed(1)}</strong></div>}
    <div className="result-score-grid">
      {result.skills.map((skill) => {
        const breakdown = result.breakdown[skill];
        const band = result.bands[skill];
        return <div key={skill}><SkillIcon skill={skill} size={18} /><span>{skillInfo[skill].name}</span>
          <strong>{breakdown ? `${breakdown.correct}/${breakdown.total}` : band !== undefined ? band.toFixed(1) : "—"}</strong>
          <small>{breakdown && band !== undefined ? `Taxminiy band ${band.toFixed(1)}` : breakdown ? "To‘g‘ri javob" : band !== undefined ? "O‘z bahosi" : "Band kiritilmagan"}</small>
        </div>;
      })}
    </div>
    {result.mode === "mock" && <p className="result-note">Listening va Reading bandlari taxminiy. Writing va Speaking uchun kiritilgan o‘z baholari overall hisobiga kiradi.</p>}
    {types.size > 0 && <div className="result-types" aria-label="Savol turi bo‘yicha natija">{[...types].map(([name, { correct, total }]) => <span key={name}>{name} <strong>{correct}/{total}</strong></span>)}</div>}
    {(["writing", "speaking"] as const).map((skill) => {
      const ratings = result.ratings?.[skill];
      return Array.isArray(ratings) && <details className="result-details" key={skill}><summary>{skillInfo[skill].name} · mezonlar bo‘yicha o‘z bahosi</summary>
        <div className="result-types">{rubricLabels[skill].map((name, index) => <span key={name}>{name} <strong>{ratings[index]?.toFixed(1)}</strong></span>)}</div>
      </details>;
    })}
    {result.writing.map((item, index) => <details className="result-details" key={index}><summary>{item.title} · {item.words}/{item.target} so‘z</summary>
      <p>{item.note}</p>{item.evidence && <blockquote lang="en">{item.evidence}</blockquote>}<p>{item.revision}</p>
      {item.signals?.map((signal) => <p key={signal}>{signal}</p>)}
      {item.checklist && <ul className="revision-checklist">{item.checklist.map((entry) => <li key={entry}>{entry}</li>)}</ul>}
      {item.answer && <p className="writing-answer" lang="en">{item.answer}</p>}
    </details>)}
    {result.writing.some(({ answer }) => answer.trim()) && <button className="text-button" type="button" onClick={onRevise}>Writing javobini tahrirlash <ArrowRight size={16} /></button>}
    {result.recordingId && <AudioReview key={result.recordingId} recordingId={result.recordingId} />}
    {result.transcripts.map(({ title, transcript }) => <details className="result-details" key={title}><summary>Transkript · {title}</summary><p lang="en">{transcript}</p></details>)}
    {result.items.length > 0 && <details className="result-details" open={result.items.length <= 14}>
      <summary>Javoblarni ko‘rish ({result.items.length})</summary>
      <div className="study-switch review-filters" aria-label="Natijani filtrlash">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Barchasi</button>
        <button type="button" aria-pressed={filter === "missed"} onClick={() => setFilter("missed")}>Xatolar</button>
        <button type="button" aria-pressed={filter === "flagged"} onClick={() => setFilter("flagged")}>Belgilangan</button>
      </div>
      {displayed.length ? <div className="review-grid">{displayed.map((item) => <ReviewItem key={item.id} item={item} />)}</div> : <p>Bu filtrda javoblar yo‘q.</p>}
    </details>}
  </div>;
}

function Week({ activity }: { activity: string[] }) {
  const days = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return <div className="study-week">{days.map((day, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const key = dayKey(date);
    const done = activity.includes(key);
    return <span key={day} className={key === dayKey(today) ? "week-today" : ""} aria-label={`${day} ${done ? "mashq bajarildi" : ""}`}>
      {day}<i className={done ? "week-done" : ""}>{done ? <Check size={14} /> : date.getDate()}</i>
    </span>;
  })}</div>;
}

export default function Workspace({ section }: { section: Section }) {
  const [history, setHistory] = useState<History>(initial);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [darkSystem, setDarkSystem] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const center = useNotificationCenter();
  const publish = center.publish;
  const [ready, setReady] = useState(false);
  const [legacyName, setLegacyName] = useState("");
  const [goalForm, setGoalForm] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [savedSession, setSavedSession] = useState<Resume | null>(null);
  const [activeResume, setActiveResume] = useState<Resume | null>(null);
  const [reviewItem, setReviewItem] = useState<Review | null>(null);
  const [initialDrafts, setInitialDrafts] = useState<Record<string, string>>({});
  const [starting, setStarting] = useState(false);
  const [selected, setSelected] = useState<StudyResult | null>(null);
  const [issue, setIssue] = useState("");
  const [notice, setNotice] = useState("");
  const [plan, setPlan] = useState<PlanItem[]>(defaultPlan);
  const [checkpoint, setCheckpoint] = useState("");
  const [mode, setMode] = useState<"practice" | "timed">("practice");
  const [mockModule, setMockModule] = useState<Module>("academic");
  const [filter, setFilter] = useState<"open" | "scheduled">("open");

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setDarkSystem(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setPreferences(loadPreferences());
    try {
      const saved = localStorage.getItem(storage) ?? localStorage.getItem(legacyStorage);
      if (saved) {
        const parsed = JSON.parse(saved) as History;
        setHistory(parsed);
        if (parsed.goal) setMockModule(parsed.goal.module);
      }
      setLegacyName(readAssessment()?.profile.name ?? "");
      setSavedSession(getResume());
    } catch {
      setIssue("Saqlangan ma’lumotlarni yuklab bo‘lmadi.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready || !history.goal) return;
    const goal = history.goal;
    let active = true;
    const accuracy = Object.fromEntries(skills.flatMap((skill) => {
      const latest = history.results.find(({ module, breakdown }) => module === goal.module && breakdown[skill]);
      const score = latest?.breakdown[skill];
      return score ? [[skill, score.correct / score.total]] : [];
    }));
    void studyPost<{ tasks: PlanItem[]; checkpoint: string }>("plan", {
      target: goal.target, minimum: goal.minimum, scores: currentBands(history), minutes: goal.minutes,
      daysRemaining: daysTo(goal.examDate), accuracy,
    }).then((response) => {
      if (active) { setPlan(response.tasks); setCheckpoint(response.checkpoint); }
    }).catch(() => { if (active) setPlan(defaultPlan); });
    return () => { active = false; };
  }, [history, ready]);

  function updatePreferences(next: Preferences) {
    setPreferences(next);
    try { savePreferences(next); } catch { setIssue("Sozlamalarni saqlab bo‘lmadi."); }
  }

  const publishStudio: StudioEvent = (type, detail) => {
    const id = crypto.randomUUID();
    const date = new Date();
    saveWorkspace({ ...history, studio: [{ id, type, detail, date: date.toISOString() }, ...(history.studio ?? [])].slice(0, 30),
      activity: [...new Set([...history.activity, dayKey(date)])].slice(-366) });
    if (preferences.results) publish({ id, kind: "result",
      title: type === "essay" ? "Essay tahlili tayyor" : "Speaking suhbat yakunlandi",
      body: detail, path: type === "essay" ? "/essay-check" : "/speaking-coach" });
  };

  function saveWorkspace(next: History) {
    setHistory(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      setIssue("Brauzer xotirasiga saqlab bo‘lmadi.");
    }
  }

  function saveGoal(goal: Goal) {
    saveWorkspace({ ...history, goal });
    setMockModule(goal.module);
    setGoalForm(false);
    setNotice("Tayyorgarlik maqsadi saqlandi.");
  }

  async function start(skill: Skill, nextMode: Mode = "practice", module = history.goal?.module ?? defaultGoal.module, revision?: StudyResult, exerciseId?: string) {
    if (starting || savedSession) return;
    setStarting(true);
    setIssue("");
    setNotice("");
    const previousIds = [...new Set(history.results.filter((result) => result.module === module && result.mode === nextMode &&
      (nextMode === "mock" || result.skills.includes(skill))).flatMap((result) => result.exerciseIds))].slice(0, 100);
    try {
      const reviseId = revision?.exerciseIds.find((id) => id.startsWith("w-"));
      const response = await studyPost<Session>("start", { skill, mode: nextMode, module, previousIds, reviseId, exerciseId });
      setInitialDrafts(revision && reviseId ? Object.fromEntries(revision.writing.map(({ answer }, index) => [
        `${reviseId}-${index}`, answer,
      ])) : {});
      setSelected(null);
      setActiveResume(null);
      setSession(response);
    } catch {
      setIssue("Mashq ochilmadi. Qayta urinib ko‘ring.");
    } finally {
      setStarting(false);
    }
  }

  function closeSession(snapshot: Resume | null) {
    setSession(null);
    setActiveResume(null);
    setSavedSession(snapshot);
    if (!snapshot) {
      const recordingId = (session ?? savedSession?.session)?.token.split(".")[1];
      if (recordingId) void removeClips(recordingId).catch(() => {});
      localStorage.removeItem(resumeKey);
    }
  }

  function resumeSession() {
    if (!savedSession) return;
    if (savedSession.session.expires <= Date.now()) {
      closeSession(null);
      setIssue("Saqlangan mashq muddati tugagan. Yangi mashqni boshlang.");
      return;
    }
    setActiveResume(savedSession);
    setSession(savedSession.session);
    setSavedSession(null);
  }

  const finished = useCallback((result: StudyResult) => {
    setSession(null);
    setSavedSession(null);
    setActiveResume(null);
    localStorage.removeItem(resumeKey);
    setSelected(result);
    if (preferences.results) publish({ id: result.id, kind: "result",
      title: result.mode === "mock" ? "Mock natijasi tayyor" : "Mashq yakunlandi",
      body: result.overall === null ? `${result.skills.map((skill) => skillInfo[skill].name).join(", ")} · tahlilni ko‘ring.` : `Overall taxmin ${result.overall.toFixed(1)}`,
      path: "/natijalar" });
    setHistory((current) => {
      const removed = current.results.at(29)?.recordingId;
      if (removed) void removeClips(removed).catch(() => {});
      const newlyMissed = new Set(result.items.filter((item) => !item.matched).map((item) => item.id));
      const next = {
        ...current,
        results: [result, ...current.results].slice(0, 30),
        reviewed: current.reviewed.filter((id) => !newlyMissed.has(id)),
        schedule: Object.fromEntries(Object.entries(current.schedule ?? {}).filter(([id]) => !newlyMissed.has(id))),
        activity: Array.from(new Set([...current.activity, dayKey(new Date(result.date))])).slice(-366),
      };
      try {
        localStorage.setItem(storage, JSON.stringify(next));
      } catch {
        setIssue("Natijani brauzer xotirasiga saqlab bo‘lmadi.");
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: preferences.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [preferences.reducedMotion, preferences.results, publish]);

  const goal = history.goal;
  const examDays = daysTo(goal?.examDate ?? "");
  const name = (goal?.name || legacyName).split(/\s+/)[0];
  const bands = currentBands(history);
  const focus = plan[0];
  const focusInfo = skillInfo[focus.skill];
  const streak = streakCount(history.activity);
  const uniqueReviews = Array.from(new Map(history.results.flatMap((entry) => entry.items).reverse().map((item) => [item.id, item])).values()).filter((item) => !item.matched);
  const today = dayKey(new Date());
  const openReviews = uniqueReviews.filter((item) => isReviewDue(history, item.id, today));
  const scheduledReviews = uniqueReviews.filter((item) => !isReviewDue(history, item.id, today));
  const weekTotal = countWeek(history.activity);
  const weekTarget = goal?.weeklyDays ?? 5;
  const studiedToday = new Set(history.results.filter(({ date }) => dayKey(new Date(date)) === today).flatMap(({ skills: covered }) => covered));
  const dailyFocus = plan.find((task) => !studiedToday.has(task.skill)) ?? focus;

  useEffect(() => {
    if (!ready) return;
    const check = () => {
      const now = new Date();
      const date = dayKey(now);
      if (preferences.reviews && openReviews.length) {
        publish({ id: `review-${date}`, kind: "review", title: "Takrorlash vaqti",
          body: `${openReviews.length} ta savolni qayta yechish mumkin.`, path: "/xatolar" });
      }
      const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (preferences.dailyReminder && time >= preferences.reminderTime && !history.activity.includes(date)) {
        publish({ id: `practice-${date}`, kind: "reminder", title: "Bugungi mashqni boshlang",
          body: "Tayyorlov yo‘lingizda navbatdagi mashq ochiq.", path: "/" });
      }
      const untilExam = daysTo(goal?.examDate ?? "", now);
      if (preferences.dailyReminder && untilExam !== null && [0, 1, 3, 7].includes(untilExam)) {
        publish({ id: `exam-${date}`, kind: "reminder", title: untilExam ? `Imtihongacha ${untilExam} kun` : "Imtihon kuni",
          body: "Maqsad va tayyorgarlik natijalarini ko‘ring.", path: "/natijalar" });
      }
    };
    check();
    const interval = window.setInterval(check, 30_000);
    return () => window.clearInterval(interval);
  }, [goal?.examDate, history.activity, openReviews.length, preferences, publish, ready]);

  function recordReview(id: string, entry: ReviewSchedule) {
    saveWorkspace({
      ...history,
      schedule: { ...history.schedule, [id]: entry },
      activity: [...new Set([...history.activity, today])].slice(-366),
    });
  }
  const latestMock = history.results.find((result) => result.mode === "mock" && result.module === (goal?.module ?? defaultGoal.module));
  const [title, description] = pageTitles[section];
  const readyToStart = ready && !starting && !savedSession;

  const theme = preferences.theme === "system" ? (darkSystem ? "dark" : "light") : preferences.theme;
  return <div className="study-shell" data-theme={theme} data-reduced={preferences.reducedMotion ? "true" : "false"} data-reading={preferences.splitReading ? "split" : "stacked"}>
    <aside className="study-sidebar">
      <Link className="study-brand" href="/" aria-label="Edvex bosh sahifa"><Brand /></Link>
      <nav className="study-nav" aria-label="Asosiy bo‘limlar">
        {navigation.map(({ id, name: label, path, icon: Icon }) => <Link key={id} href={path} aria-current={id === section ? "page" : undefined}>
          <Icon size={20} strokeWidth={1.85} /><span>{label}</span>{id === section && <i />}
        </Link>)}
      </nav>
      <div className="sidebar-foot">
        <span className="sidebar-target"><Target size={19} /></span>
        <div><strong>{goal ? `${goal.target.toFixed(1)} band` : "IELTS maqsadi"}</strong><p>{goal ? moduleName[goal.module] : "Maqsadni belgilang"}</p></div>
        <button className="sidebar-edit" type="button" aria-label="Maqsadni o‘zgartirish" onClick={() => setGoalForm(true)}><ChevronRight size={18} /></button>
      </div>
    </aside>
    <main className="study-main">
      <header className="study-top">
        <div className="study-breadcrumb">Edvex <ChevronRight size={14} /> <strong>{navigation.find(({ id }) => id === section)?.name}</strong></div>
        <div className="study-top-actions"><button className="notice-bell" type="button" aria-label={center.unread ? `Bildirishnomalar (${center.unread} yangi)` : "Bildirishnomalar"} onClick={() => setNotificationsOpen(true)}><Bell size={19} />{center.unread > 0 && <b>{Math.min(center.unread, 99)}</b>}</button><span className="streak-pill" title="Ketma-ket mashq kunlari"><Flame size={17} /> <strong>{streak}</strong> <span>kun</span></span><span className="study-avatar" aria-label={name || "Profil"}>{name ? Array.from(name)[0].toLocaleUpperCase("uz") : "A"}</span></div>
      </header>
      <div className="study-content route-entry" key={section}>
        {issue && <p className="study-alert" role="alert">{issue}</p>}
        {notice && <p className="study-alert success" role="status">{notice}</p>}
        {savedSession && !session && <section className="resume-banner">
          <div><strong>Yakunlanmagan mashq</strong><p>{modeName[savedSession.session.mode]} · {savedSession.index + 1}/{savedSession.session.exercises.length} qism. {savedSession.deadline !== null && "Taymer ishlashda davom etadi."}</p></div>
          <button type="button" className="primary" onClick={resumeSession}>Davom ettirish <Play size={16} /></button>
          <button type="button" className="secondary" onClick={() => closeSession(null)}>Bekor qilish</button>
        </section>}
        {selected && <ResultDetail key={selected.id} result={selected} onClose={() => setSelected(null)} onRevise={() => void start("writing", "practice", selected.module, selected)} />}

        <div className="study-page-heading">
          <div><div className="study-kicker"><span /> IELTS TAYYORGARLIGI</div><h1>{section === "today" && name ? `Salom, ${name}.` : title}</h1><p>{description}</p></div>
          <button className="secondary target-button" type="button" onClick={() => setGoalForm(true)}><Target size={18} /> {goal ? "Maqsadni tahrirlash" : "Maqsad belgilash"}</button>
        </div>

        {section === "today" && <>
          <section className="study-hero">
            <div className="study-hero-copy">
              <span className="study-hero-label"><span /> BUGUNGI TAVSIYA</span>
              <h2>{dailyFocus.title}.</h2>
              <p>{dailyFocus.detail}</p>
              <div className="hero-actions">
                <button className="primary" type="button" disabled={!readyToStart} onClick={() => void start(dailyFocus.skill)}>Mashqni boshlash <ArrowRight size={19} /></button>
                <span><Clock3 size={16} /> {dailyFocus.minutes} daqiqa</span>
              </div>
            </div>

          </section>

          <div className="study-summary">
            <article><SkillIcon skill={focus.skill} /><div><span>Ustuvor ko‘nikma</span><strong>{focusInfo.name}</strong></div></article>
            <article><span className="study-skill-icon orange"><Flame size={20} /></span><div><span>Ketma-ket mashq</span><strong>{streak} kun</strong></div></article>
            <article><span className="study-skill-icon green"><Check size={20} /></span><div><span>Yakunlangan mashqlar</span><strong>{history.results.length}</strong></div></article>
          </div>

          <div className="study-panels">
            <section className="study-panel roadmap">
              <div className="panel-heading"><div><h2>Tayyorlov yo‘li</h2><p>Ko‘nikmalar bo‘yicha ketma-ket mashqlar</p></div><Link href="/mashqlar" className="text-button">Barchasi <ArrowRight size={16} /></Link></div>
              {plan.map((task) => <button className="roadmap-row" type="button" key={task.skill} disabled={!readyToStart} onClick={() => void start(task.skill)}>
                <SkillIcon skill={task.skill} size={18} /><div><strong>{task.title}</strong><span>{skillInfo[task.skill].name} · {task.minutes} daqiqa</span></div>
                {studiedToday.has(task.skill) ? <small className="roadmap-done">Bajarildi</small> : task.skill === dailyFocus.skill && <small>Navbatdagi</small>}<ChevronRight size={18} />
              </button>)}
              {checkpoint && <Link className="roadmap-checkpoint" href="/mock-testlar"><CalendarDays size={17} /><span>{checkpoint}</span><ChevronRight size={17} /></Link>}
            </section>
            <div className="panel-stack">
              <section className="study-panel">
                <div className="panel-heading"><div><h2>Bu hafta</h2><p>Mashq qilgan kunlaringiz</p></div><span className="study-skill-icon purple"><CalendarDays size={19} /></span></div>
                <Week activity={history.activity} />
                <div className="weekly-meter"><span>Haftalik maqsad</span><strong>{weekTotal}/{weekTarget} kun</strong><progress value={Math.min(weekTotal, weekTarget)} max={weekTarget} aria-label="Haftalik mashq maqsadi" /></div>
              </section>
              {openReviews.length > 0 && <Link className="review-shortcut" href="/xatolar"><span className="study-skill-icon orange"><ListChecks size={18} /></span><span><strong>{openReviews.length} ta xatoni takrorlash</strong><small>Bugungi takrorlashlar</small></span><ChevronRight size={18} /></Link>}
              <section className="study-panel goal-panel">
                <div className="panel-heading"><div><h2>IELTS maqsadi</h2><p>{goal ? moduleName[goal.module] : "Shaxsiy tayyorgarlik rejasi"}</p></div><span className="study-skill-icon blue"><Target size={19} /></span></div>
                <strong className="goal-band">{(goal?.target ?? defaultGoal.target).toFixed(1)} <span>{goal ? "overall" : "tavsiya etilgan band"}</span></strong>
                {examDays !== null && examDays >= 0 && <p>{examDays === 0 ? "Imtihon bugun" : `Imtihongacha ${examDays} kun`}</p>}
                <button type="button" className="text-button" onClick={() => setGoalForm(true)}>{goal ? "Maqsadni ko‘rish" : "Maqsadimni tanlash"} <ArrowRight size={16} /></button>
              </section>
            </div>
          </div>
        </>}

        {section === "practice" && <>
          <div className="study-switch" aria-label="Mashq rejimi">
            <button type="button" aria-pressed={mode === "practice"} onClick={() => setMode("practice")}><BookOpen size={17} /> Taymersiz</button>
            <button type="button" aria-pressed={mode === "timed"} onClick={() => setMode("timed")}><Clock3 size={17} /> Taymerli</button>
          </div>
          <div className="skill-grid">{skills.map((skill) => <article className="study-panel skill-card" key={skill}>
            <SkillIcon skill={skill} size={23} /><h2>{skillInfo[skill].name}</h2><p>{skillInfo[skill].description}</p>
            <button className="text-button" type="button" disabled={!readyToStart} onClick={() => void start(skill, mode)}>Mashqni boshlash <ArrowRight size={17} /></button>
          </article>)}</div>
          <Library module={goal?.module ?? defaultGoal.module} enabled={readyToStart} onStart={(item) => void start(item.skill, mode, goal?.module ?? defaultGoal.module, undefined, item.id)} />
          <section className="study-panel grammar-link"><div><h2>Grammatika diagnostikasi</h2><p>10 savol orqali qaysi grammatika mavzularini takrorlash kerakligini biling.</p></div><Link className="secondary" href="/onboarding?retry=1">Savollarni boshlash <ArrowRight size={17} /></Link></section>
        </>}

        {section === "mock" && <>
          <div className="study-switch" aria-label="IELTS moduli">
            {(Object.keys(moduleName) as Module[]).map((key) => <button key={key} type="button" aria-pressed={mockModule === key} onClick={() => setMockModule(key)}>{moduleName[key]}</button>)}
          </div>
          <section className="study-panel mock-main">
            <div><span className="study-skill-icon blue"><ClipboardCheck size={22} /></span><h2>To‘liq {moduleName[mockModule]} mock</h2><p>Edvex’ning IELTS formatidagi original mashqlari. Listening, Reading, Writing va Speaking javoblarini yakunda tahlil qiling.</p>
              <div className="mock-labels"><span><Clock3 size={16} /> 2 soat 44 daqiqa</span><span><ListChecks size={16} /> To‘rt ko‘nikma</span></div>
              <button type="button" className="primary" disabled={!readyToStart} onClick={() => void start("listening", "mock", mockModule)}>Mockni boshlash <ArrowRight size={18} /></button>
            </div>
            <div className="mock-section-list">{skills.map((skill) => <div key={skill}><SkillIcon skill={skill} size={17} /><strong>{skillInfo[skill].name}</strong><span>{{ listening: "40 savol", reading: "40 savol", writing: "2 vazifa", speaking: "3 qism" }[skill]}</span></div>)}</div>
          </section>
          <OfficialLibrary module={mockModule} />
          <section className="study-panel grammar-link"><div><h2>Vaqtli bo‘lim mashqi</h2><p>Bitta ko‘nikmani tanlab, vaqtli topshiriq ishlang.</p></div><button className="secondary" type="button" disabled={!readyToStart} onClick={() => void start("reading", "timed", mockModule)}>Reading mashqi <ArrowRight size={17} /></button></section>
        </>}

        {section === "mistakes" && <>
          <div className="study-switch" aria-label="Xatolar filtri">
            <button type="button" aria-pressed={filter === "open"} onClick={() => setFilter("open")}>Bugun ({openReviews.length})</button>
            <button type="button" aria-pressed={filter === "scheduled"} onClick={() => setFilter("scheduled")}>Rejalashtirilgan ({scheduledReviews.length})</button>
          </div>
          {(filter === "open" ? openReviews : scheduledReviews).length ? <div className="review-grid notebook">
            {(filter === "open" ? openReviews : scheduledReviews).map((item) => <article key={item.id} className="review-item">
              <div className="review-item-title"><span>{skillInfo[item.skill].name} · {item.title}</span><span>{history.schedule?.[item.id]?.due}</span></div>
              <h3 lang="en">{item.prompt}</h3>
              <p>Takrorlash bosqichi {history.schedule?.[item.id]?.stage ?? 0}/4</p>
              <div className="mistake-actions"><button className="text-button" type="button" onClick={() => setReviewItem(item)}>Savolni qayta yechish <ArrowRight size={16} /></button></div>
            </article>)}
          </div> : <section className="study-panel empty-state"><SkillIcon skill="reading" /><h2>{filter === "open" ? "Bugungi takrorlashlar tugadi" : "Rejalashtirilgan takrorlashlar yo‘q"}</h2><p>Listening va Reading xatolari qayta mashq qilish uchun shu yerda chiqadi.</p><Link href="/mashqlar" className="secondary">Mashqlarga o‘tish <ArrowRight size={17} /></Link></section>}
        </>}

        {section === "results" && <>
          <div className="skill-grid result-band-grid">{skills.map((skill) => <article className="study-panel skill-card" key={skill}>
            <SkillIcon skill={skill} size={21} /><h2>{skillInfo[skill].name}</h2><strong className="band-value">{bands[skill]?.toFixed(1) ?? "—"}</strong><p>{bands[skill] !== undefined ? `Maqsad ${(goal?.minimum || goal?.target || defaultGoal.target).toFixed(1)}` : "Band hali aniqlanmagan"}</p>
          </article>)}</div>
          <Analytics history={history} />
          <section className="study-panel result-history">
            <div className="panel-heading"><div><h2>Mashqlar tarixi</h2><p>{latestMock?.overall === null || latestMock?.overall === undefined ? "Yakunlangan sinovlar va mashqlar" : `Oxirgi overall taxmin ${latestMock.overall.toFixed(1)}`}</p></div><span className="study-skill-icon blue"><TrendingUp size={20} /></span></div>
            {history.results.length ? history.results.map((result) => <button className="history-row" key={result.id} type="button" onClick={() => {
              setSelected(result);
              window.scrollTo({ top: 0, behavior: preferences.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
            }}><span className="study-skill-icon blue">{result.mode === "mock" ? <ClipboardCheck size={18} /> : <Check size={18} />}</span><span><strong>{result.mode === "mock" ? `${moduleName[result.module]} mock` : `${skillInfo[result.skills[0]].name} · ${modeName[result.mode]}`}</strong><small>{shortDate(result.date)}</small></span><ChevronRight size={18} /></button>) : <p className="history-empty">Birinchi mashqni yakunlaganingizda natija shu yerda ko‘rinadi.</p>}
            <Link className="text-button" href="/diagnostika">Grammatika diagnostikasi natijasi <ArrowUpRight size={17} /></Link>
          </section>
        </>}

        {section === "settings" && <Settings history={history} prefs={preferences} onPrefs={updatePreferences} onGoal={() => setGoalForm(true)} onImport={saveWorkspace} onNotifications={() => setNotificationsOpen(true)} />}
        {section === "essay" && <Essay onComplete={publishStudio} />}
        {section === "conversation" && <Conversation prefs={preferences} onComplete={publishStudio} />}

        <footer className="study-footer"><span>Edvex</span><span>IELTS tayyorgarlik</span></footer>
      </div>
    </main>
    {notificationsOpen && <NotificationCenter center={center} onClose={() => setNotificationsOpen(false)} />}
    {goalForm && <GoalForm value={goal} onClose={() => setGoalForm(false)} onSave={saveGoal} />}
    {session && <Runner session={session} initialDrafts={initialDrafts} resumed={activeResume} onClose={closeSession} onFinish={finished} />}
    {reviewItem && <ReviewDrill item={reviewItem} previous={history.schedule?.[reviewItem.id]} onResult={(entry) => recordReview(reviewItem.id, entry)} onClose={() => setReviewItem(null)} />}
  </div>;
}
