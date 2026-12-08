import type { Metadata } from "next";
import UseEffectPractice from "@/components/use-effect-practice";

export const metadata: Metadata = {
  title: "useEffect & Dependency Array — Interview Practice",
  description:
    "useEffect side effects, cleanup, dependency array rules aur infinite loops par output-based interview questions.",
};

export default function UseEffectPage() {
  return <UseEffectPractice />;
}
