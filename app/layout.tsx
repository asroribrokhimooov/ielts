import type { Metadata } from "next";
import "./globals.css";
import "./study/study.css";
import "./study/studio.css";

export const metadata: Metadata = {
  title: "Edvex — IELTS tayyorgarlik",
  description: "Ingliz tili darajangizni bilib oling va tayyorgarlikni boshlang.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uz"><body>{children}</body></html>;
}
