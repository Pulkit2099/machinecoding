import type { Metadata } from "next";
import RenderingPractice from "@/components/rendering-practice";

export const metadata: Metadata = {
  title: "React Rendering & Memoization — Interview Practice",
  description:
    "React re-render, React.memo, useMemo, useCallback aur key prop par output-based interview questions.",
};

export default function RenderingPage() {
  return <RenderingPractice />;
}
