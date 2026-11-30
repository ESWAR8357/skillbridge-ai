export const roles = [
  "Frontend developer",
  "Backend developer",
  "Full-stack developer",
  "Java developer",
  "Python developer",
  "Software engineer",
] as const;
export const requirements: Record<string, string[]> = {
  "Frontend developer": [
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "React",
    "Accessibility",
    "Testing",
    "Git",
  ],
  "Backend developer": [
    "JavaScript",
    "Node.js",
    "Express",
    "SQL",
    "MongoDB",
    "API design",
    "Testing",
    "Git",
  ],
  "Full-stack developer": [
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "SQL",
    "API design",
    "Testing",
    "Git",
  ],
  "Java developer": [
    "Java",
    "Spring",
    "SQL",
    "API design",
    "Testing",
    "Git",
    "Algorithms",
    "OOP",
  ],
  "Python developer": [
    "Python",
    "Django",
    "SQL",
    "API design",
    "Testing",
    "Git",
    "Algorithms",
    "OOP",
  ],
  "Software engineer": [
    "Algorithms",
    "OOP",
    "Git",
    "Testing",
    "SQL",
    "API design",
    "JavaScript",
    "System design",
  ],
};
export const resources: Record<string, string> = {
  React: "https://react.dev/learn",
  TypeScript: "https://www.typescriptlang.org/docs/",
  JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
  Git: "https://git-scm.com/book/en/v2",
  Python: "https://docs.python.org/3/tutorial/",
  Java: "https://dev.java/learn/",
  SQL: "https://www.postgresql.org/docs/current/tutorial.html",
  "Node.js": "https://nodejs.org/en/learn",
  Accessibility: "https://www.w3.org/WAI/tutorials/",
};
export function gaps(role: string, skills: string[]) {
  const needed = requirements[role] || requirements[roles[0]];
  const known = skills.map((s) => s.toLowerCase());
  return {
    needed,
    missing: needed.filter((s) => !known.includes(s.toLowerCase())),
    score: Math.round(
      (100 * needed.filter((s) => known.includes(s.toLowerCase())).length) /
        needed.length,
    ),
  };
}
export function resumeAnalysis(text: string, jd: string, role: string) {
  const words = new Set(
    (jd.match(/[a-z][a-z.+#-]{2,}/gi) || []).map((s) => s.toLowerCase()),
  );
  const candidates = [
    ...new Set([
      ...(requirements[role] || []),
      ...Array.from(words)
        .filter(
          (s) =>
            ![
              "the",
              "and",
              "with",
              "for",
              "you",
              "our",
              "are",
              "will",
              "have",
              "this",
              "that",
              "from",
            ].includes(s),
        )
        .slice(0, 18),
    ]),
  ];
  const keywords = candidates.filter(
    (s, i) =>
      candidates.findIndex((k) => k.toLowerCase() === s.toLowerCase()) === i,
  );
  const found = keywords.filter((s) => {
    const escaped = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(text);
  });
  const missing = keywords.filter((s) => !found.includes(s));
  const tips = [
    ...(!/\d+\s*%|\d+\+/.test(text)
      ? [
          "Quantify a project outcome: users served, latency reduced, or tests added.",
        ]
      : []),
    ...(!/project/i.test(text)
      ? ["Add a projects section with your specific contribution."]
      : []),
    ...(!/education/i.test(text)
      ? ["Include an education or training section."]
      : []),
    ...(!/github|portfolio/i.test(text)
      ? ["Link a GitHub profile or portfolio with working examples."]
      : []),
  ];
  return {
    score: Math.round(
      (found.length / Math.max(keywords.length, 1)) * 75 +
        ((4 - tips.length) / 4) * 25,
    ),
    found,
    missing,
    tips,
    mode: "Rubric-based coaching",
    notice:
      "Estimated compatibility, not an official employer ATS score. Text extraction cannot assess visual PDF formatting.",
  };
}
export function question(
  role: string,
  type: string,
  index: number,
  level: string,
) {
  const skill = (requirements[role] || requirements[roles[0]])[index % 8];
  return type === "HR"
    ? [
        "Tell me about a project where you overcame a difficult problem.",
        "Describe a disagreement with a teammate and how you resolved it.",
        "Why are you interested in this role?",
      ][index % 3]
    : `For a ${level.toLowerCase()} ${role.toLowerCase()} role, explain ${skill} and describe a practical example, a trade-off, and how you would test your approach.`;
}
export function evaluate(answer: string) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const example = /example|project|built|implemented/i.test(answer);
  const trade = /trade|however|cost|alternative|instead/i.test(answer);
  const test = /test|verify|measure|assert/i.test(answer);
  return {
    score: Math.min(
      100,
      Math.round(
        Math.min(words / 100, 1) * 40 +
          Number(example) * 25 +
          Number(trade) * 20 +
          Number(test) * 15,
      ),
    ),
    strengths: [
      ...(example ? ["You grounded the answer in an example."] : []),
      ...(trade ? ["You considered trade-offs."] : []),
      ...(test ? ["You mentioned verification."] : []),
    ],
    improvements: [
      ...(!example ? ["Use one concrete project example."] : []),
      ...(!trade ? ["Explain a trade-off and the alternative."] : []),
      ...(!test ? ["Describe how you would verify correctness."] : []),
      ...(words < 60
        ? ["Develop your reasoning beyond a short definition."]
        : []),
    ],
    sample:
      "In a project, I first clarified the requirement and implemented the smallest reliable approach. I compared an alternative against complexity and performance costs. I verified the result with unit tests and measured the outcome. Replace these general statements with accurate details from your own work.",
    mode: "Rubric-based coaching",
  };
}
export const practice = [
  {
    topic: "JavaScript",
    difficulty: "Beginner",
    q: "What does console.log(typeof null) print?",
    options: ["null", "object", "undefined", "boolean"],
    answer: 1,
    why: "typeof null returns object, a historical JavaScript behavior.",
  },
  {
    topic: "React",
    difficulty: "Intermediate",
    q: "Which is the best key for a reordered list?",
    options: [
      "Array index",
      "Math.random()",
      "Stable record ID",
      "Current time",
    ],
    answer: 2,
    why: "A stable ID preserves component identity across reorderings.",
  },
  {
    topic: "HTML & CSS",
    difficulty: "Beginner",
    q: "Which element gives a button keyboard behavior by default?",
    options: ["div", "span", "button", "label"],
    answer: 2,
    why: "Native button elements support focus and keyboard activation.",
  },
  {
    topic: "Database",
    difficulty: "Intermediate",
    q: "What does a unique index enforce?",
    options: [
      "Sorted insertion",
      "No duplicate indexed values",
      "No nulls in every column",
      "Automatic backups",
    ],
    answer: 1,
    why: "A unique index prevents duplicate values for the indexed key.",
  },
  {
    topic: "Node & Express",
    difficulty: "Intermediate",
    q: "What should Express error middleware accept?",
    options: ["req, res", "err, req, res, next", "res, next", "Only err"],
    answer: 1,
    why: "Express identifies error handlers by their four parameters.",
  },
  {
    topic: "JavaScript",
    difficulty: "Advanced",
    q: "What is the output order: console.log(1); Promise.resolve().then(()=>console.log(2)); console.log(3)?",
    options: ["1 2 3", "2 1 3", "1 3 2", "3 2 1"],
    answer: 2,
    why: "Synchronous logs run first, then the promise microtask.",
  },
];
export type Entry = {
  kind: "Interview" | "Resume" | "Practice" | "Skills";
  score: number;
  date: string;
  detail: string;
};
export type Progress = {
  name: string;
  role: string;
  skills: string[];
  completed: string[];
  history: Entry[];
};
export const initial: Progress = {
  name: "Member",
  role: roles[0],
  skills: [],
  completed: [],
  history: [],
};
export function report(p: Progress) {
  const latest = (kind: Entry["kind"]) =>
    p.history.find((x) => x.kind === kind)?.score ?? 0;
  const scores = {
    Interview: latest("Interview"),
    Resume: latest("Resume"),
    Practice: latest("Practice"),
    Skills: gaps(p.role, p.skills).score,
  };
  return {
    scores,
    overall: Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 4),
    completed: p.history.length,
    missing: gaps(p.role, p.skills).missing,
  };
}
export function learningStreak(history: Entry[], now = new Date()): number {
  const days = new Set(
    history.map((e) => new Date(e.date).toLocaleDateString("en-CA")),
  );
  const cursor = new Date(now);
  let count = 0;
  if (!days.has(cursor.toLocaleDateString("en-CA")))
    cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.toLocaleDateString("en-CA"))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}
