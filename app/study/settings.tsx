"use client";

import Link from "next/link";
import { Bell, ChevronRight, Clock3, Database, Eye, Headphones, Search, Sparkles, Target, Timer, Volume2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import Backup from "./backup";
import { defaultGoal, moduleName, type History } from "./model";
import type { Preferences } from "./preferences";

function Row({ title, detail, icon, tone, control, tags, query }: {
  title: string; detail: string; icon: ReactNode; tone: string; control: ReactNode; tags?: string; query: string;
}) {
  if (query && !`${title} ${detail} ${tags ?? ""}`.toLocaleLowerCase("uz").includes(query)) return null;
  return <div className="settings-row">
    <span className={`study-skill-icon ${tone}`}>{icon}</span>
    <span className="settings-row-copy"><strong>{title}</strong><small>{detail}</small></span>
    <div className="settings-control">{control}</div>
  </div>;
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: () => void }) {
  return <button className="settings-toggle" type="button" role="switch" aria-label={label} aria-checked={value} onClick={onChange}><span /></button>;
}

export default function Settings({ history, prefs, onPrefs, onGoal, onImport, onNotifications }: {
  history: History; prefs: Preferences; onPrefs: (prefs: Preferences) => void; onGoal: () => void;
  onImport: (history: History) => void; onNotifications: () => void;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase("uz");
  const goal = history.goal ?? defaultGoal;
  const toggle = (name: "reducedMotion" | "splitReading" | "autoplay" | "results" | "reviews" | "dailyReminder") =>
    () => onPrefs({ ...prefs, [name]: !prefs[name] });

  return <div className="settings-page">
    <label className="settings-search"><Search size={19} /><input aria-label="Sozlamadan qidirish" placeholder="Sozlamadan qidirish" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    <section className="settings-section"><h2>IELTS rejasi</h2><div className="settings-group">
      <Row query={query} tags="profil modul overall maqsad imtihon sana" title="IELTS maqsadi" detail={`${moduleName[goal.module]} · ${goal.target.toFixed(1)} overall`} tone="blue" icon={<Target size={18} />}
        control={<button className="settings-link" type="button" onClick={onGoal}>Tahrirlash <ChevronRight size={17} /></button>} />
      <Row query={query} tags="vaqt hafta mashq" title="O‘qish jadvali" detail={`Kuniga ${goal.minutes} daqiqa · haftasiga ${goal.weeklyDays ?? 5} kun`} tone="green" icon={<Clock3 size={18} />}
        control={<button className="settings-link" type="button" onClick={onGoal}>Sozlash <ChevronRight size={17} /></button>} />
    </div></section>
    <section className="settings-section"><h2>Ko‘rinish va qulaylik</h2><div className="settings-group">
      <Row query={query} tags="oq qora dark theme" title="Rang mavzusi" detail="Tizimga mos, yorug‘ yoki qorong‘i rejim" tone="purple" icon={<Eye size={18} />}
        control={<select aria-label="Rang mavzusi" value={prefs.theme} onChange={(event) => onPrefs({ ...prefs, theme: event.target.value as Preferences["theme"] })}><option value="system">Tizim</option><option value="light">Yorug‘</option><option value="dark">Qorong‘i</option></select>} />
      <Row query={query} title="Harakatni kamaytirish" detail="Sahifa va dialog animatsiyalarini qisqartirish" tone="orange" icon={<Sparkles size={18} />}
        control={<Toggle label="Harakatni kamaytirish" value={prefs.reducedMotion} onChange={toggle("reducedMotion")} />} />
      <Row query={query} title="Reading ikki ustunda" detail="Katta ekranda matn va savollar yonma-yon" tone="green" icon={<Eye size={18} />}
        control={<Toggle label="Reading ikki ustunda" value={prefs.splitReading} onChange={toggle("splitReading")} />} />
    </div></section>
    <section className="settings-section"><h2>Ovoz va Speaking</h2><div className="settings-group">
      <Row query={query} title="Savolni ovozli o‘qish" detail="Speaking suhbatida yangi savolni avtomatik o‘qish" tone="purple" icon={<Headphones size={18} />}
        control={<Toggle label="Savolni ovozli o‘qish" value={prefs.autoplay} onChange={toggle("autoplay")} />} />
      <Row query={query} title="Ovoz tezligi" detail="Speaking suhbatida o‘qib berish tezligi" tone="blue" icon={<Volume2 size={18} />}
        control={<select aria-label="Ovoz tezligi" value={prefs.voiceSpeed} onChange={(event) => onPrefs({ ...prefs, voiceSpeed: Number(event.target.value) })}>
          <option value={0.8}>0.8×</option><option value={0.95}>0.95×</option><option value={1}>1×</option><option value={1.15}>1.15×</option>
        </select>} />
    </div></section>
    <section className="settings-section"><h2>Bildirishnomalar</h2><div className="settings-group">
      <Row query={query} title="Natijalar" detail="Essay, Speaking va mock yakunlanganda" tone="blue" icon={<Bell size={18} />}
        control={<Toggle label="Natija bildirishnomalari" value={prefs.results} onChange={toggle("results")} />} />
      <Row query={query} title="Takrorlash eslatmasi" detail="Muddati kelgan xatolar uchun" tone="orange" icon={<Bell size={18} />}
        control={<Toggle label="Takrorlash bildirishnomalari" value={prefs.reviews} onChange={toggle("reviews")} />} />
      <Row query={query} title="Kunlik eslatma" detail="Edvex ochiq turganda tanlangan vaqtda keladi" tone="green" icon={<Timer size={18} />}
        control={<Toggle label="Kunlik eslatma" value={prefs.dailyReminder} onChange={toggle("dailyReminder")} />} />
      {prefs.dailyReminder && <Row query={query} title="Eslatma vaqti" detail="Brauzeringizning mahalliy vaqti" tone="green" icon={<Clock3 size={18} />}
        control={<input aria-label="Eslatma vaqti" type="time" value={prefs.reminderTime} onChange={(event) => {
          if (event.target.value) onPrefs({ ...prefs, reminderTime: event.target.value });
        }} />} />}
      <Row query={query} title="Bildirishnomalar markazi" detail="Xabarlaringizni ko‘rish" tone="purple" icon={<Bell size={18} />}
        control={<button type="button" className="settings-link" onClick={onNotifications}>Ochish <ChevronRight size={17} /></button>} />
    </div></section>
    <section className="settings-section"><h2>Ma’lumotlar</h2><div className="settings-group">
      <Row query={query} title="Mashq tarixi" detail="Natijalar va tahlillar" tone="blue" icon={<Database size={18} />}
        control={<Link className="settings-link" href="/natijalar">Ko‘rish <ChevronRight size={17} /></Link>} />
      <Row query={query} tags="json fayl eksport import zaxira backup" title="Saqlangan nusxa" detail="Maqsad va mashq tarixini JSON orqali ko‘chirish" tone="green" icon={<Database size={18} />}
        control={<Backup history={history} onImport={onImport} />} />
    </div></section>
    <p className="settings-empty" role="status">Bu so‘rovga mos sozlama topilmadi.</p>
  </div>;
}
