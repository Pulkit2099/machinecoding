"use client";

import { useEffect, useState } from "react";

type Level = "Easy" | "Medium" | "Hard";

type Question = {
  id: number;
  level: Level;
  title: string;
  question: string;
  code: string;
  answer: string;
  explanation: string;
};

const QUESTIONS: Question[] = [
  {
    id: 1,
    level: "Easy",
    title: "Empty dependency array = mount par ek baar",
    question: "Effect kitni baar chalega?",
    code: `useEffect(() => {
  console.log("mounted");
}, []);`,
    answer: "Sirf 1 baar — component mount hone par.",
    explanation:
      "Empty array `[]` ka matlab: effect ko kisi dependency ki zaroorat nahi, isliye sirf initial render ke baad ek baar chala diya jata hai. componentDidMount jaisa behavior.",
  },
  {
    id: 2,
    level: "Easy",
    title: "Koi dependency array nahi",
    question: "Effect kitni baar chalega?",
    code: `useEffect(() => {
  console.log("rendered");
});`,
    answer: "Har render ke baad.",
    explanation:
      "Dependency array nahi hai → React maanta hai ki effect har baar chahiye, isliye component har render ke baad effect chalata hai. Performance issue ka ban sakta hai.",
  },
  {
    id: 3,
    level: "Easy",
    title: "State dependency",
    question: "Effect kab chalega?",
    code: `const [count, setCount] = useState(0);

useEffect(() => {
  console.log("count changed", count);
}, [count]);`,
    answer: "Mount par 1 baar, aur phir jab bhi `count` change hota hai.",
    explanation:
      "`[count]` ka matlab: `count` change hone par hi effect re-run ho. Agar `count` same raha to skip kar diya jata hai.",
  },
  {
    id: 4,
    level: "Medium",
    title: "Cleanup function kab chalta hai?",
    question: "Neeche wale code mein console kya print hoga (unmount se pehle)?",
    code: `useEffect(() => {
  console.log("effect ran");
  return () => {
    console.log("cleanup");
  };
}, []);`,
    answer: "Pehle 'effect ran', phir unmount hone par 'cleanup'.",
    explanation:
      "Cleanup function pichle effect ka saaf-karan karta hai — unmount par, ya phir effect dobara chalne se pehle (purana cleanup chala, phir naya effect). Timer, event listener, subscription remove karne ke liye use hota hai.",
  },
  {
    id: 5,
    level: "Medium",
    title: "setTimeout bina cleanup = memory leak",
    question: "Button 3 baar click karne par kitne timers chal rahe honge?",
    code: `useEffect(() => {
  const id = setTimeout(() => console.log("tick"), 1000);
}, []);  // cleanup nahi hai

<button onClick={() => setCount(c => c + 1)}>re-render</button>`,
    answer: "3 timer chal rahe honge (leak), kyunki purane clear nahi huye.",
    explanation:
      "Effect har render ke baad nahi chal raha (array empty hai), lekin agar dependency wala ho aur cleanup na ho, to purane timers/listeners reh jaate hain. Hamesha `clearTimeout` ya `removeEventListener` cleanup mein likho.",
  },
  {
    id: 6,
    level: "Hard",
    title: "useEffect async nahi ho sakta seedhe",
    question: "Kya yeh kaam karega? `async useEffect(() => ...)`",
    code: `useEffect(async () => {
  const res = await fetch("/api/data");
  const json = await res.json();
  console.log(json);
}, []);`,
    answer: "Nahi — useEffect ka return value cleanup function hona chahiye, Promise nahi.",
    explanation:
      "`async function` hamesha Promise return karta hai. React usse cleanup function maanne ki koshish karega aur warning dega. Sahi tareeka: effect ke andar alag async function banakar call karo.",
  },
  {
    id: 7,
    level: "Hard",
    title: "Object dependency array = infinite loop risk",
    question: `config object naya ban raha hai — effect infinite baar kyun chal raha hai?`,
    code: `const config = { theme: "dark" };

useEffect(() => {
  console.log("effect");
}, [config]);`,
    answer: "Kyunki `config` har render mein naya object reference banata hai → dependency change maan li jati hai → infinite loop.",
    explanation:
      "Objects/arrays compare hote hain reference se, value se nahi. Har render mein `{ theme: 'dark' }` ek naya object hai, isliye `[config]` hamesha 'change' maana jata hai. Fix: object ko `useMemo` mein rakho ya component ke bahar define karo.",
  },
  {
    id: 8,
    level: "Medium",
    title: "Cleanup phir naya effect (dependency change)",
    question: "`count` 1 se 2 hua, to console kya print hoga?",
    code: `useEffect(() => {
  console.log("effect", count);
  return () => console.log("cleanup", count);
}, [count]);  // count 1 se 2 hua`,
    answer: "Pehle 'cleanup 1', phir 'effect 2'.",
    explanation:
      "Jab dependency change hoti hai, to React pehle purane effect ka cleanup chalata hai, phir naye deps ke saath naya effect run karta hai.",
  },
  {
    id: 9,
    level: "Medium",
    title: "useEffect vs componentDidMount timing",
    question: "Effect DOM update ke pehle chalta hai ya baad mein?",
    code: `useEffect(() => {
  console.log("after paint");
}, []);`,
    answer: "DOM update (paint) ke baad chalta hai — asynchronous, blocking nahi karta.",
    explanation:
      "useEffect commit aur paint ke baad schedule hota hai. Agar DOM ko turant measure karna hai (scroll position, dimensions), to `useLayoutEffect` use karo (paint se pehle, synchronous).",
  },
  {
    id: 10,
    level: "Hard",
    title: "Multiple effects execution order",
    question: "Console output kya hoga (mount par)?",
    code: `useEffect(() => console.log("A"), []);
useEffect(() => console.log("B"), []);
useEffect(() => console.log("C"), []);`,
    answer: "A → B → C (likhne ke kram mein).",
    explanation:
      "Multiple effects same order mein chalte hain jisme likhe gaye hain. Agar dependencies change hon, to unka cleanup aur re-run bhi same order mein hota hai.",
  },
];

const levelStyles: Record<Level, string> = {
  Easy: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  Medium: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  Hard: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
};

// ======================
// Live Demo
// ======================
function EffectLogger({ label }: { label: string }) {
  useEffect(() => {
    console.log(`${label} effect ran`);
    return () => console.log(`${label} cleanup`);
  }, [label]);
  return (
    <div className="rounded-lg border border-black/10 bg-zinc-100 p-3 text-xs font-mono text-zinc-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">
      {label} — console check karein
    </div>
  );
}

function LiveDemo() {
  const [showA, setShowA] = useState(true);
  const [showB, setShowB] = useState(true);
  const [count, setCount] = useState(0);

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="mb-4">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Mount / Unmount / Count change — console mein effect aur cleanup dekho
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showA}
            onChange={() => setShowA((v) => !v)}
            className="rounded border-zinc-600 text-indigo-600 focus:ring-indigo-500 dark:bg-zinc-800"
          />
          Effect A dikhao
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showB}
            onChange={() => setShowB((v) => !v)}
            className="rounded border-zinc-600 text-indigo-600 focus:ring-indigo-500 dark:bg-zinc-800"
          />
          Effect B dikhao
        </label>
        <button
          type="button"
          onClick={() => setCount((c) => c + 1)}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Count: {count}
        </button>
      </div>

      <div className="flex gap-4">
        {showA && <EffectLogger label="A" />}
        {showB && <EffectLogger label="B" />}
        <div className="flex-1 pl-4 border-l border-black/10 dark:border-white/10">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            <strong>Kya dekhna:</strong>
            <ul className="mt-2 list-disc pl-4 text-sm text-zinc-500 dark:text-zinc-400 space-y-1">
              <li>Mount par dono effects chalenge.</li>
              <li>Ek checkbox uncheck karne par uska cleanup chalega.</li>
              <li>Count change karne par koi naya effect nahi chalega (array empty hai).</li>
            </ul>
          </p>
        </div>
      </div>
    </div>
  );
}

// ======================
// Page
// ======================
export default function UseEffectPractice() {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const allRevealed = QUESTIONS.every((q) => revealed[q.id]);

  const toggle = (id: number) =>
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleAll = () => {
    if (allRevealed) {
      setRevealed({});
      return;
    }
    const next: Record<number, boolean> = {};
    for (const q of QUESTIONS) next[q.id] = true;
    setRevealed(next);
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          React Interview Practice
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          useEffect & Dependency Array
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-300">
          Side effects, cleanup, dependency array, infinite loops aur timing se
          related output-based questions.
        </p>
      </header>

      <section className="mb-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-sm dark:border-indigo-500/30 dark:bg-indigo-500/10">
        <h2 className="font-semibold text-indigo-900 dark:text-indigo-200">
          Yaad rakhne wale rules
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-indigo-900/80 dark:text-indigo-100/80">
          <li>
            <code>[]</code> → sirf mount par ek baar.
          </li>
          <li>
            Koi array nahi → har render ke baad.
          </li>
          <li>
            <code>[dep]</code> → mount par + jab `dep` change ho.
          </li>
          <li>
            Cleanup unmount par ya effect re-run hone se pehle chalta hai.
          </li>
          <li>
            Objects/arrays reference se compare hote hain → `useMemo` rakho.
          </li>
          <li>
            Effect seedhe <code>async</code> nahi ho sakta; andar alag async
            function banalo.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-semibold">Live demo</h2>
        <LiveDemo />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">
            Questions ({QUESTIONS.length})
          </h2>
          <button
            type="button"
            onClick={toggleAll}
            className="rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
          >
            {allRevealed ? "Sab chhupao" : "Sab answers dikhao"}
          </button>
        </div>

        <ol className="space-y-5">
          {QUESTIONS.map((q) => {
            const isOpen = Boolean(revealed[q.id]);
            return (
              <li
                key={q.id}
                className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-900">
                    {q.id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${levelStyles[q.level]}`}
                  >
                    {q.level}
                  </span>
                  <h3 className="font-semibold">{q.title}</h3>
                </div>

                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
                  {q.question}
                </p>

                <pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-[13px] leading-relaxed text-zinc-100">
                  <code>{q.code}</code>
                </pre>

                <button
                  type="button"
                  onClick={() => toggle(q.id)}
                  className="mt-3 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  {isOpen ? "Answer chhupao" : "Answer dekho"}
                </button>

                {isOpen ? (
                  <div className="mt-3 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                    <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                      ✅ {q.answer}
                    </p>
                    <p className="text-sm text-emerald-900/80 dark:text-emerald-100/80">
                      {q.explanation}
                    </p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
