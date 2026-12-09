"use client";

import { Bell, BookOpen, CheckCheck, CircleCheck, Clock3, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type Notice = { id: string; kind: "result" | "review" | "reminder"; title: string; body: string; path: string; date?: string };
type StoredNotice = Notice & { date: string; read: boolean };
const key = "edvex.notifications.v1";

function readNotices(): StoredNotice[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]") as StoredNotice[];
  } catch {
    return [];
  }
}

export function useNotificationCenter() {
  const [notices, setNotices] = useState<StoredNotice[]>([]);
  useEffect(() => { setNotices(readNotices()); }, []);

  const update = useCallback((transform: (value: StoredNotice[]) => StoredNotice[]) => {
    const next = transform(readNotices());
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Session updates still appear. */ }
    setNotices(next);
  }, []);

  const publish = useCallback((notice: Notice) => {
    update((current) => current.some(({ id }) => id === notice.id)
      ? current
      : [{ ...notice, date: notice.date ?? new Date().toISOString(), read: false }, ...current].slice(0, 60));
  }, [update]);

  return {
    notices, publish, unread: notices.filter(({ read }) => !read).length,
    readOne: (id: string) => update((current) => current.map((item) => item.id === id ? { ...item, read: true } : item)),
    readAll: () => update((current) => current.map((item) => ({ ...item, read: true }))),
  };
}

const icons = { result: CircleCheck, review: BookOpen, reminder: Clock3 };

export default function NotificationCenter({ center, onClose }: { center: ReturnType<typeof useNotificationCenter>; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [onlyUnread, setOnlyUnread] = useState(false);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const visible = center.notices.filter((item) => !onlyUnread || !item.read);

  return <dialog ref={dialog} className="study-dialog notification-dialog" aria-labelledby="notifications-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="study-dialog-inner">
      <div className="dialog-head"><span className="study-skill-icon blue"><Bell size={22} /></span>
        <button type="button" className="icon-button" aria-label="Bildirishnomalarni yopish" onClick={onClose}><X size={20} /></button></div>
      <h2 id="notifications-title">Bildirishnomalar</h2>
      <div className="notice-controls"><div className="study-switch" aria-label="Bildirishnoma filtri">
        <button type="button" aria-pressed={!onlyUnread} onClick={() => setOnlyUnread(false)}>Barchasi</button>
        <button type="button" aria-pressed={onlyUnread} onClick={() => setOnlyUnread(true)}>O‘qilmagan ({center.unread})</button>
      </div><button className="text-button" type="button" disabled={center.unread === 0} onClick={() => center.readAll()}><CheckCheck size={17} /> Barchasini o‘qish</button></div>
      <div className="notice-list">
        {visible.length ? visible.map((item) => {
          const Icon = icons[item.kind];
          return <Link className="notice-row" key={item.id} href={item.path} onClick={() => { center.readOne(item.id); onClose(); }}>
            <span className={`study-skill-icon ${item.kind === "review" ? "orange" : "blue"}`}><Icon size={17} /></span>
            <span><strong>{item.title}</strong><small>{item.body}</small><time dateTime={item.date}>{new Date(item.date).toLocaleString("uz-UZ", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}</time></span>
            {!item.read && <i aria-label="O‘qilmagan" />}
          </Link>;
        }) : <div className="notice-empty"><Bell size={24} /><p>{onlyUnread ? "Yangi bildirishnoma yo‘q." : "Natijalar va mashq eslatmalari shu yerga keladi."}</p></div>}
      </div>
    </div>
  </dialog>;
}
