"use client";

import { useState } from "react";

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
    title: "Same value se teen updates",
    question:
      "Button click par final count kya hoga aur kitne re-renders honge? (production build maano)",
    code: `function Counter() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log(count);
  };

  return <button onClick={handleClick}>{count}</button>;
}`,
    answer: "console.log: 0  •  final count: 1  •  re-renders: 1",
    explanation:
      "Teeno calls same render ke stale count (0) se calculate hoti hain, isliye har call 'count = 1' set karti hai. React unhe batch karke ek hi re-render karta hai — last-write-wins, final value 1.",
  },
  {
    id: 2,
    level: "Easy",
    title: "Updater function ke saath",
    question: "In teen calls ke baad final count kya hoga?",
    code: `setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1);`,
    answer: "final count: 3  •  re-renders: 1",
    explanation:
      "Updater functions queue me sequence se chalti hain aur har call ko latest state milti hai. Batch hone ke baad bhi teeno apply hoti hain, isliye 0 → 1 → 2 → 3.",
  },
  {
    id: 3,
    level: "Medium",
    title: "Direct value + updater mix",
    question: "Is mix ke baad final count kya hoga?",
    code: `setCount(count + 1);      // count = 0 → set 1
setCount(count + 1);      // count = 0 → set 1
setCount((c) => c + 1);   // latest = 1 → 2`,
    answer: "final count: 2  •  re-renders: 1",
    explanation:
      "Direct updates dono stale count (0) se aate hain, isliye dono 'set to 1' karte hain (last wins). Uske baad updater latest value 1 par +1 karke 2 bana deti hai.",
  },
  {
    id: 4,
    level: "Medium",
    title: "setTimeout ke andar updates",
    question:
      "React 18+ me mount hone par final count aur re-renders kitne honge?",
    code: `useEffect(() => {
  setTimeout(() => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  }, 0);
}, []);`,
    answer: "final count: 2  •  re-renders: 1 (React 18+)",
    explanation:
      "React 18 se automatic batching timeouts, promises, aur native event handlers par bhi apply hota hai. React 17 me yahi code 2 re-renders deta tha.",
  },
  {
    id: 5,
    level: "Hard",
    title: "await batch ko todta hai",
    question:
      "handleClick chalane par final count aur total re-renders kitne honge?",
    code: `async function handleClick() {
  setCount((c) => c + 1);
  setCount((c) => c + 1);
  await someApiCall();
  setCount((c) => c + 1);
  setCount((c) => c + 1);
}`,
    answer: "final count: 4  •  re-renders: 2",
    explanation:
      "await se pehle wale dono updates ek batch hain, aur await ke baad wale naya batch. Har batch ek render deta hai, isliye total 2 re-renders aur value 4.",
  },
  {
    id: 6,
    level: "Hard",
    title: "flushSync — batching opt-out",
    question: "Do flushSync calls ke baad final count aur re-renders kitne?",
    code: `import { flushSync } from "react-dom";

function handleClick() {
  flushSync(() => setCount((c) => c + 1));
  flushSync(() => setCount((c) => c + 1));
}`,
    answer: "final count: 2  •  re-renders: 2 (synchronous)",
    explanation:
      "flushSync batch ko todta hai aur DOM ko turant update karta hai. Har flushSync apna synchronous render force karta hai — isliye 2 re-renders. Ise sparingly use karo.",
  },
  {
    id: 7,
    level: "Easy",
    title: "Do alag state variables",
    question: "handleClick ke baad final values aur re-renders?",
    code: `const [a, setA] = useState(0);
const [b, setB] = useState(0);

const handleClick = () => {
  setA(a + 1);
  setB(b + 1);
};`,
    answer: "a = 1, b = 1  •  re-renders: 1",
    explanation:
      "Alag-alag state variables ke updates bhi same event me batch ho jaate hain, isliye sirf ek hi re-render hota hai.",
  },
  {
    id: 8,
    level: "Medium",
    title: "Native DOM event listener",
    question: "React 18+ me button click par final count aur re-renders?",
    code: `useEffect(() => {
  const btn = document.getElementById("btn");
  const onClick = () => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  };
  btn.addEventListener("click", onClick);
  return () => btn.removeEventListener("click", onClick);
}, []);`,
    answer: "final count: 2  •  re-renders: 1 (React 18+)",
    explanation:
      "React 18 ka automatic batching native addEventListener callbacks ko bhi cover karta hai. React 17 me yahi 2 renders deta tha.",
  },
  {
    id: 9,
    level: "Hard",
    title: "useEffect ke andar updates",
    question: "Mount hone par final count aur extra re-renders?",
    code: `useEffect(() => {
  setCount((c) => c + 1);
  setCount((c) => c + 1);
}, []);`,
    answer: "final count: 2  •  extra re-renders: 1",
    explanation:
      "Effect mount ke baad chalta hai. Dono updates batch hokar ek extra render dete hain. Dependency array empty hai, isliye effect dobara nahi chalta.",
  },
  {
    id: 10,
    level: "Medium",
    title: "Same value par bailout",
    question: "Click karne par kya hoga (count already 0 hai)?",
    code: `const [count, setCount] = useState(0);

const handleClick = () => {
  setCount(0); // same as current value
};`,
    answer: "Koi visible change nahi  •  typically re-render nahi (bailout)",
    explanation:
      "Jab naya state current ke barabar hota hai (Object.is), React bail out karta hai — children re-render nahi hote aur effects nahi chalte. (React component ko internally ek baar render kar sakta hai, par commit skip hota hai.)",
  },
];

const levelStyles: Record<Level, string> = {
  Easy: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  Medium: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  Hard: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
};

function LiveDemo() {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState(
    "Koi button dabao aur value ke saath note dekho.",
  );

  const stale = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    setNote(
      "3x setCount(count + 1) → value 1 hi badhegi (stale value), 1 render.",
    );
  };

  const updater = () => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setNote("3x setCount(c => c + 1) → value 3 badhegi, 1 render.");
  };

  const timeout = () => {
    setTimeout(() => {
      setCount((c) => c + 1);
      setCount((c) => c + 1);
    }, 0);
    setNote("setTimeout ke andar 2 updates → value 2 badhegi, 1 render (React 18+).");
  };

  const reset = () => {
    setCount(0);
    setNote("Reset ho gaya.");
  };

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Current count
          </p>
          <p className="text-4xl font-bold tabular-nums">{count}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
        >
          Reset
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={stale}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Stale value x3
        </button>
        <button
          type="button"
          onClick={updater}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Updater x3
        </button>
        <button
          type="button"
          onClick={timeout}
          className="rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white hover:bg-teal-500"
        >
          setTimeout x2
        </button>
      </div>

      <p className="mt-4 rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-700 dark:bg-white/5 dark:text-zinc-300">
        {note}
      </p>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Note: dev mode me React StrictMode render functions double-invoke kar
        sakta hai — render count production build me hi exactly sochna.
      </p>
    </div>
  );
}

export default function BatchingPractice() {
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
          Batching — Output Based Questions
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-300">
          React 18+ me state updates automatically batch hote hain. Har question
          me pehle khud socho ki output kya aayega, phir answer reveal karo.
        </p>
      </header>

      <section className="mb-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-sm dark:border-indigo-500/30 dark:bg-indigo-500/10">
        <h2 className="font-semibold text-indigo-900 dark:text-indigo-200">
          Yaad rakhne wale rules
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-indigo-900/80 dark:text-indigo-100/80">
          <li>Same tick ke saare updates ek hi re-render me combine hote hain.</li>
          <li>
            Event handlers, promises, timeouts, native listeners — sab par
            automatic batching (React 18+).
          </li>
          <li>
            Direct value (<code>setCount(count + 1)</code>) stale hoti hai;
            updater (<code>setCount(c =&gt; c + 1)</code>) latest value use karti
            hai.
          </li>
          <li><code>await</code> aur <code>flushSync</code> batch ko todte hain.</li>
          <li>Same value set karne par React bail out kar deta hai.</li>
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
