"use client";

import React, { useState } from "react";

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
    title: "Parent re-render hoga to child bhi?",
    question:
      "Agar `Parent` ka state change ho jaye, to `Child` bhi re-render hoga kya (agar `React.memo` na laga ho)?",
    code: `function Parent() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(count + 1)}>{count}</button>
      <Child name="Pulkit" />
    </div>
  );
}

function Child({ name }: { name: string }) {
  console.log("Child rendered");
  return <div>Hello {name}</div>;
}`,
    answer: "Haan — Child bhi re-render hoga.",
    explanation:
      "React default me jab parent re-render hota hai, to uske sabhi children bhi re-render hote hain, chahe unke props change na huye hon. `React.memo` isse rokti hai.",
  },
  {
    id: 2,
    level: "Easy",
    title: "React.memo kya karta hai?",
    question:
      "`React.memo(Child)` lagaane se kya farak padta hai? Child kab re-render hoga?",
    code: `const Child = React.memo(function Child({ name }: { name: string }) {
  console.log("Child rendered");
  return <div>Hello {name}</div>;
});`,
    answer: "Child sirf tab re-render hoga jab uske props change honge.",
    explanation:
      "`React.memo` shallow comparison karta hai props ki. Agar `name` same hai, to React render skip kar deta hai — yani parent ke re-render ka asar child par nahi padega.",
  },
  {
    id: 3,
    level: "Medium",
    title: "Inline object prop memo ko tod deta hai",
    question: "Child memo hai, phir bhi har baar render kyun ho raha hai?",
    code: `<Parent>
  {/* inline object → naya reference har render */}
  <Child config={{ theme: "dark" }} />
</Parent>`,
    answer: "Kyunki inline object `{ theme: 'dark' }` har render mein naya reference banata hai → props change maan liya jata hai → memo useless.",
    explanation:
      "`React.memo` shallow comparison karta hai. Do alag objects kabhi `===` nahi hote, chahe content same ho. Isliye har render mein `config` prop naya hota hai aur child re-render ho jata hai.\n\nFix: object ko `useMemo` mein wrap karo ya component ke bahar define karo.",
  },
  {
    id: 4,
    level: "Medium",
    title: "Inline function prop + memo",
    question: "Child memo hai, lekin `onClick` inline hai — kya re-render hoga?",
    code: `<Parent>
  <Child onClick={() => console.log("clicked")} />
</Parent>`,
    answer: "Haan, har baar re-render hoga.",
    explanation:
      "Inline arrow function `() => ...` har render mein naya function reference banata hai. `React.memo` props compare karte waqt `onClick` naya maanta hai, isliye memo break ho jata hai.\n\nFix: `useCallback` use karo.",
  },
  {
    id: 5,
    level: "Medium",
    title: "useCallback kya karta hai?",
    question: "Code dikhao jisse `onClick` reference stable rahe.",
    code: `const handleClick = useCallback(() => {
  console.log("clicked");
}, []);  // empty deps → kabhi nahi badlega

<Child onClick={handleClick} />`,
    answer: "`useCallback` ek stable function reference return karta hai jab tak dependencies change na hon.",
    explanation:
      "Empty dependency array `[]` ke saath, `handleClick` har render mein same function deta hai. `React.memo` wale child ko same `onClick` milega → re-render nahi hoga jab tak baaki props same hon.",
  },
  {
    id: 6,
    level: "Hard",
    title: "useMemo kab use karein?",
    question:
      "Ek mahenge calculation (bade array ko filter/sort) ke baad result render karna hai. Kya `useMemo` zaroori hai?",
    code: `const expensive = useMemo(() => {
  return bigData.filter((x) => x.active).sort((a, b) => a.id - b.id);
}, [bigData]);`,
    answer: "Haan, agar `bigData` same hai to calculation repeat nahi hogi aur result stable rahega.",
    explanation:
      "`useMemo` calculation ka result cache karta hai. Dependencies same hon to purana result wapas karta hai — bina calculation ke. Isse child ko pass karne wale values stable rehte hain aur memo bhi kaam karta hai.",
  },
  {
    id: 7,
    level: "Medium",
    title: "Key prop galat use karna (index vs id)",
    question: "List render karte waqt `key={index}` ke saath kya masla aa sakta hai?",
    code: `{items.map((item, index) => (
  <TodoItem key={index} item={item} />
))`,
    answer: "List mein insert/delete karne par React ko pata nahi chalta ki kaunsa item kaunsa hai → UI bugs aur extra re-renders.",
    explanation:
      "Index key tab tak theek hai jab tak list static ho. Agar beech mein item delete hua, to React ke liye purane indices naye items se map ho jaate hain aur state (input focus, animation, etc.) galat item par chali jaati hai.\n\nBest practice: hamesha unique stable ID use karo (`key={item.id}`).",
  },
  {
    id: 8,
    level: "Hard",
    title: "Context change bypasses memo?",
    question: "Child `React.memo` hai lekin parent ka context value change hua — kya child re-render hoga?",
    code: `const Child = React.memo(({ name }) => <div>{name}</div>);

function Parent() {
  const theme = useContext(ThemeContext);
  return <Child name={theme} />;
}`,
    answer: "Haan — agar `theme` context value change hui to Child re-render hoga.",
    explanation:
      "`React.memo` sirf props compare karta hai. Context value change hone par React child ko re-render karta hai chahe memo laga ho ya na ho. Memo context changes ko rok nahi paata.",
  },
  {
    id: 9,
    level: "Easy",
    title: "Same value set karne par kya hoga?",
    question: `setCount(0) jab count pehle se 0 hai — kya re-render hoga?`,
    code: `const [count, setCount] = useState(0);
setCount(0);`,
    answer: "Nahi — React bail out kar deta hai.",
    explanation:
      "Agar naya state current state ke barabar ho (`Object.is` comparison), to React render skip kar deta hai — components re-render nahi hote aur effects nahi chalte.",
  },
  {
    id: 10,
    level: "Medium",
    title: "Children prop aur memo",
    question: `Children pass karne par memo kaise kaam karta hai?`,
    code: `<Parent>
  <MemoizedChild>
    <ExpensiveGrandChild />
  </MemoizedChild>
</Parent>`,
    answer: "Children bhi props hain — agar children element same reference hai to memo kaam karega, warna re-render hoga.",
    explanation:
      "JSX children bhi `props.children` mein pass hote hain. Parent re-render par naya `<ExpensiveGrandChild />` element banega → memo break ho jayega.\n\nFix: children ko `useMemo` mein wrap karo ya `Children` prop stable rakho.",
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
function MemoChild({ name, count }: { name: string; count: number }) {
  console.log(`MemoChild rendered: ${name}`);
  return (
    <div className="rounded-lg border border-black/10 bg-zinc-100 p-3 text-sm dark:border-white/10 dark:bg-zinc-800">
      <div className="text-zinc-500 dark:text-zinc-400 text-xs font-mono">
        MemoChild render
      </div>
      <div className="font-mono">{name} — {count}</div>
    </div>
  );
}

const MemoizedChild = React.memo(MemoChild);

function LiveDemo() {
  const [parentCount, setParentCount] = useState(0);
  const [childName, setChildName] = useState("Pulkit");
  const [childCount, setChildCount] = useState(0);

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="mb-4">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Parent render count
        </p>
        <p className="text-2xl font-bold tabular-nums">{parentCount}</p>
        <button
          type="button"
          onClick={() => setParentCount((c) => c + 1)}
          className="mt-2 rounded-lg bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Parent re-render karo
        </button>
      </div>

      <div className="mb-4 flex gap-3">
        <button
          type="button"
          onClick={() => setChildName("Amit")}
          className="rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
        >
          Child name → &quot;Amit&quot;
        </button>
        <button
          type="button"
          onClick={() => setChildCount((c) => c + 1)}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Child ka apna count
        </button>
      </div>

      <div className="flex items-start gap-4">
        <MemoizedChild name={childName} count={childCount} />
        <div className="flex-1 pl-4 border-l border-black/10 dark:border-white/10">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            <strong>Kya dekhna:</strong> Parent re-render karne par bhi
            <strong>MemoChild render nahi hoga</strong> agar `name` aur
            `count` same rahe. Console check karo.
          </p>
        </div>
      </div>
    </div>
  );
}

// ======================
// Page
// ======================
export default function RenderingPractice() {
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
          Rendering & Memoization
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-300">
          Kyun re-render hota hai, `React.memo`, `useMemo`, `useCallback`, aur
          `key` prop se related output-based questions.
        </p>
      </header>

      <section className="mb-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-sm dark:border-indigo-500/30 dark:bg-indigo-500/10">
        <h2 className="font-semibold text-indigo-900 dark:text-indigo-200">
          Yaad rakhne wale rules
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-indigo-900/80 dark:text-indigo-100/80">
          <li>
            Default me parent re-render hona → saare children re-render hote
            hain.
          </li>
          <li>
            <code>React.memo</code> sirf props ka shallow comparison karta hai;
            context changes ko nahi rok paata.
          </li>
          <li>
            Inline object aur function har render mein naye reference banate
            hain → memo break hota hai.
          </li>
          <li>
            <code>useCallback</code> function ko stable rakhta hai;
            <code>useMemo</code> value ko cache karta hai.
          </li>
          <li>Hamesha <code>{'key={item.id}'}</code> use karo, index nahi.</li>
          <li>Same value set karne par React bail out karta hai.</li>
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
