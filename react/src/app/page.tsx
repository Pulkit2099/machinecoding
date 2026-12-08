import Link from "next/link";

const TOPICS = [
  {
    href: "/batching",
    title: "Batching",
    description:
      "Output-based questions: kitne re-renders, final value kya, aur kyun. Live demo ke saath.",
    tag: "Ready",
  },
  {
    href: "/rendering",
    title: "Rendering & Memoization",
    description:
      "React.memo, useMemo, useCallback, key prop aur re-render rules par practice.",
    tag: "Ready",
  },
  {
    href: "/usedeffect",
    title: "useEffect & Dependency Array",
    description:
      "Side effects, cleanup, dependency array aur infinite loops par practice.",
    tag: "Ready",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
        Machine Coding · Interview Prep
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        React Interview Practice
      </h1>
      <p className="mt-3 max-w-xl text-zinc-600 dark:text-zinc-300">
        Topic-wise, output-based React interview questions. Pehle khud output
        socho, phir answer reveal karke explanation padho.
      </p>

      <div className="mt-8 grid gap-4">
        {TOPICS.map((topic) => (
          <Link
            key={topic.href}
            href={topic.href}
            className="group rounded-2xl border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-white/10 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{topic.title}</h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                {topic.tag}
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
              {topic.description}
            </p>
            <p className="mt-3 text-sm font-medium text-indigo-600 group-hover:underline dark:text-indigo-400">
              Practice shuru karo →
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
