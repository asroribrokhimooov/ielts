import { notFound, redirect } from "next/navigation";
import Workspace from "../study/workspace";

const routes = {
  mashqlar: "practice",
  "mock-testlar": "mock",
  xatolar: "mistakes",
  natijalar: "results",
  sozlamalar: "settings",
  "essay-check": "essay",
  "speaking-coach": "conversation",
} as const;

export function generateStaticParams() {
  return [...Object.keys(routes), "dashboard"].map((section) => ({ section }));
}

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "dashboard") redirect("/");
  if (!Object.hasOwn(routes, section)) notFound();
  return <Workspace section={routes[section as keyof typeof routes]} />;
}
