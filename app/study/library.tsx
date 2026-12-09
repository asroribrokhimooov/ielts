"use client";

import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { formatName, skillInfo, skills, type CatalogItem, type Format, type Module, type Skill } from "./model";

export default function Library({ module, enabled, onStart }: { module: Module; enabled: boolean; onStart: (item: CatalogItem) => void }) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [skill, setSkill] = useState<"all" | Skill>("all");
  const [level, setLevel] = useState<"all" | CatalogItem["level"]>("all");
  const [format, setFormat] = useState<"all" | Format>("all");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setStatus("loading");
    void fetch(`/api/study/catalog?module=${module}`, { signal: request.signal }).then((response) => {
      if (!response.ok) throw new Error("Catalog unavailable");
      return response.json() as Promise<CatalogItem[]>;
    }).then((value) => {
      if (!request.signal.aborted) { setItems(value); setStatus("ready"); }
    }).catch(() => { if (!request.signal.aborted) setStatus("error"); });
    return () => request.abort();
  }, [module, reload]);

  const filtered = items.filter((item) => (skill === "all" || skill === item.skill) &&
    (level === "all" || level === item.level) && (format === "all" || item.formats.includes(format)));
  const advanced = [...filtered].sort((a, b) => Number(b.level === "advanced") - Number(a.level === "advanced"));

  return <section className="study-panel practice-library">
    <div className="panel-heading"><div><h2>Mashqlar kutubxonasi</h2><p>Ko‘nikma, qiyinlik va savol turi bo‘yicha mashq tanlang.</p></div><span className="study-skill-icon blue"><SlidersHorizontal size={19} /></span></div>
    <div className="advanced-filters">
      <label>Ko‘nikma<select value={skill} onChange={(event) => setSkill(event.target.value as typeof skill)}>
        <option value="all">Hammasi</option>{skills.map((key) => <option key={key} value={key}>{skillInfo[key].name}</option>)}
      </select></label>
      <label>Qiyinlik<select value={level} onChange={(event) => setLevel(event.target.value as typeof level)}>
        <option value="all">Hammasi</option><option value="core">Asosiy</option><option value="advanced">Murakkab</option>
      </select></label>
      <label>Savol turi<select value={format} onChange={(event) => setFormat(event.target.value as typeof format)}>
        <option value="all">Hammasi</option>{Object.entries(formatName).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select></label>
    </div>
    {status === "loading" && <p role="status">Topshiriqlar yuklanmoqda…</p>}
    {status === "error" && <button className="text-button" type="button" onClick={() => setReload(reload + 1)}>Kutubxonani qayta yuklash <ArrowRight size={16} /></button>}
    {status === "ready" && (advanced.length ? <div className="library-results">
      {advanced.map((item) => {
        const info = skillInfo[item.skill];
        const Icon = info.icon;
        return <button type="button" className="library-item" key={item.id} disabled={!enabled} onClick={() => onStart(item)}>
          <span className={`study-skill-icon ${info.tone}`}><Icon size={17} /></span>
          <span><strong lang="en">{item.title}</strong><small>{info.name} · {item.count} {item.formats.length ? "savol" : "vazifa"} · {item.level === "advanced" ? "Murakkab" : "Asosiy"}</small></span>
          <ArrowRight size={16} />
        </button>;
      })}
    </div> : <p>Bu filtrlarga mos topshiriq topilmadi.</p>)}
  </section>;
}
