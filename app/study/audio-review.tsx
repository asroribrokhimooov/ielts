"use client";

import { useEffect, useState } from "react";
import { loadClips } from "./audio-store";

export default function AudioReview({ recordingId }: { recordingId: string }) {
  const [clips, setClips] = useState<{ id: string; url: string }[]>([]);
  useEffect(() => {
    let cancelled = false;
    let urls: { id: string; url: string }[] = [];
    void loadClips(recordingId).then((items) => {
      if (cancelled) return;
      urls = items.map(({ id, blob }) => ({ id, url: URL.createObjectURL(blob) }));
      setClips(urls);
    }).catch(() => {});
    return () => {
      cancelled = true;
      urls.forEach(({ url }) => URL.revokeObjectURL(url));
    };
  }, [recordingId]);
  if (!clips.length) return null;
  return <details className="result-details"><summary>Speaking yozuvlarini tinglash</summary>
    <div className="audio-review">{clips.map(({ id, url }) => {
      const part = Number(id.split("-").at(-1)) + 1;
      return <div key={id}><span>Part {part}</span><audio src={url} controls aria-label={`Speaking part ${part}`} /></div>;
    })}</div>
  </details>;
}
