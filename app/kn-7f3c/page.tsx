import type { Metadata } from "next";
import DeskEditor from "./DeskEditor";

export const metadata: Metadata = {
  title: "Content desk",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function DeskPage() {
  return <DeskEditor />;
}
