import type { Metadata } from "next";
import BatchingPractice from "@/components/batching-practice";

export const metadata: Metadata = {
  title: "React Batching — Output Interview Practice",
  description:
    "React state batching par output-based interview questions with answers and live demo.",
};

export default function BatchingPage() {
  return <BatchingPractice />;
}
