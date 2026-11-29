import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  FileText,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  roles,
  requirements,
  resources,
  learningStreak,
  gaps,
  resumeAnalysis,
  question,
  evaluate,
  practice,
  initial,
  report,
  type Progress,
  type Entry,
} from "./domain";
import "./style.css";
const nav = [
  ["Overview", LayoutDashboard],
  ["Mock interview", AudioLines],
  ["Resume studio", FileText],
  ["Skill gaps", Target],
  ["Learning roadmap", Route],
  ["Practice lab", Code2],
  ["Readiness report", TrendingUp],
  ["Settings", Settings],
] as const;
function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem("skillbridge") || "null");
    return p &&
      Array.isArray(p.history) &&
      Array.isArray(p.skills) &&
      Array.isArray(p.completed) &&
      roles.includes(p.role)
      ? p
      : structuredClone(initial);
  } catch {
    return structuredClone(initial);
  }
}
function App() {
  const [p, setP] = useState(load),
    [page, setPage] = useState("Welcome"),
    [menu, setMenu] = useState(false),
    [dark, setDark] = useState(
      () => localStorage.getItem("skillbridge-theme") === "dark",
    ),
    [toast, setToast] = useState(""),
    [text, setText] = useState(""),
    [jd, setJd] = useState(""),
    [analysis, setAnalysis] = useState<ReturnType<
      typeof resumeAnalysis
    > | null>(null),
    [answer, setAnswer] = useState(""),
    [feedback, setFeedback] = useState<ReturnType<typeof evaluate> | null>(
      null,
    ),
    [index, setIndex] = useState(0),
    [type, setType] = useState("Technical"),
    [level, setLevel] = useState("Beginner"),
    [selected, setSelected] = useState<number | null>(null),
    [qindex, setQindex] = useState(0),
    [topic, setTopic] = useState("All topics"),
    [difficulty, setDifficulty] = useState("All levels"),
    [busy, setBusy] = useState(false),
    [signed, setSigned] = useState(false),
    [live, setLive] = useState(false),
    [liveFeedback, setLiveFeedback] = useState("");
  const r = report(p),
    gap = gaps(p.role, p.skills);
  const notify = (v: string) => {
    setToast(v);
    setTimeout(() => setToast(""), 4500);
  };
  function update(next: Progress) {
    setP(next);
    localStorage.setItem("skillbridge", JSON.stringify(next));
    if (signed)
      void api("/progress", "PUT", next).catch(() =>
        notify("Cloud save failed. Progress is saved on this device."),
      );
  }
  function record(kind: Entry["kind"], score: number, detail: string) {
    update({
      ...p,
      history: [
        { kind, score, date: new Date().toISOString(), detail },
        ...p.history,
      ].slice(0, 100),
    });
  }
  function go(v: string) {
    setPage(v);
    setMenu(false);
    window.scrollTo(0, 0);
  }
  async function api(path: string, method = "GET", body?: unknown) {
    const response = await fetch("/api" + path, {
      method,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.headers.get("content-type")?.includes("application/json"))
      throw new Error(
        "Account service unavailable. Explore the local demo or configure the Express API.",
      );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  }
  async function pdf(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify("Please choose a PDF under 5 MB.");
      return;
    }
    setBusy(true);
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).href;
      const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
      const doc = await task.promise;
      if (doc.numPages > 10)
        throw new Error("Choose a resume with 10 pages or fewer.");
      let content = "";
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const data = await page.getTextContent();
        content +=
          data.items.map((x) => ("str" in x ? x.str : "")).join(" ") + "\n";
      }
      await task.destroy();
      if (!content.trim())
        throw new Error(
          "No selectable text found. Paste text from your scanned resume.",
        );
      setText(content.slice(0, 20000));
      notify("PDF extracted locally. Nothing was uploaded.");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Unable to read PDF");
    } finally {
      setBusy(false);
    }
  }
  function exportReport() {
    const body = JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        name: p.name,
        role: p.role,
        ...r,
        history: p.history,
        methodology:
          "Four equal weights: latest interview, resume, practice and declared skill coverage. Unassessed areas count as zero. Rule-based coaching estimates, not hiring predictions.",
      },
      null,
      2,
    );
    const url = URL.createObjectURL(
      new Blob([body], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "skillbridge-readiness.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Report exported.");
  }
  const card = (title: string, children: React.ReactNode, extra?: string) => (
    <section className={"card " + (extra || "")}>
      <h3>{title}</h3>
      {children}
    </section>
  );
  const roleSelect = (
    <label className="field">
      Target role
      <select
        value={p.role}
        onChange={(e) => update({ ...p, role: e.target.value })}
      >
        {roles.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  const quiz = practice.filter(
    (q) =>
      (topic === "All topics" || q.topic === topic) &&
      (difficulty === "All levels" || q.difficulty === difficulty),
  );
  const q = quiz[qindex % Math.max(quiz.length, 1)];
  return (
    <div className={dark ? "app dark" : "app"}>
      {page === "Welcome" ? (
        <>
          <header className="landing-nav">
            <a className="brand" href="#">
              <span className="brand-icon">
                <GraduationCap />
              </span>
              SkillBridge <b>AI</b>
            </a>
            <div>
              <button className="text-button" onClick={() => go("Settings")}>
                Sign in
              </button>
              <button className="primary" onClick={() => go("Overview")}>
                Explore demo <ArrowUpRight size={16} />
              </button>
            </div>
          </header>
          <main className="landing">
            <span className="eyebrow">
              <Sparkles size={15} /> YOUR AMBITION. A CLEARER DIRECTION.
            </span>
            <h1>
              Your next chapter.
              <br />
              <em>Built on your skills.</em>
            </h1>
            <p>
              Bridge the gap between education and employment.
              <br />
              Practice with purpose, discover your gaps, and build a plan that
              moves you forward.
            </p>
            <button className="primary big" onClick={() => go("Overview")}>
              Find your starting point <ArrowRight size={18} />
            </button>
            <small>
              No signup. No API credits. Your progress stays on your device.
            </small>
            <div className="landing-cards">
              {[
                [
                  "01",
                  "Know where you stand",
                  "A transparent readiness snapshot, grounded in your practice.",
                ],
                [
                  "02",
                  "Make every session count",
                  "Turn interview feedback into your next learning milestone.",
                ],
                [
                  "03",
                  "See yourself move forward",
                  "One workspace for skills, resumes, interviews, and progress.",
                ],
              ].map(([n, t, d]) => (
                <article key={n}>
                  <span>{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </main>
        </>
      ) : (
        <>
          <aside className={menu ? "sidebar open" : "sidebar"}>
            <a
              className="brand"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                go("Welcome");
              }}
            >
              <span className="brand-icon">
                <GraduationCap />
              </span>
              SkillBridge <b>AI</b>
            </a>
            <div className="workspace-label">YOUR WORKSPACE</div>
            <nav>
              {nav.map(([label, Icon]) => (
                <button
                  key={label}
                  className={page === label ? "nav-item active" : "nav-item"}
                  onClick={() => go(label)}
                >
                  <Icon size={19} />
                  {label}
                  {page === label && <span className="active-dot" />}
                </button>
              ))}
            </nav>
            <div className="sidebar-bottom">
              <div className="coach-box">
                <Sparkles size={22} />
                <h4>A little progress, every day.</h4>
                <p>Your next opportunity starts with your next small step.</p>
                <button onClick={() => go("Learning roadmap")}>
                  Open your roadmap <ArrowRight size={15} />
                </button>
              </div>
              <button className="profile" onClick={() => go("Settings")}>
                <span className="avatar">
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                <span>
                  <b>{p.name}</b>
                  <small>
                    {signed ? "Connected account" : "Personal workspace"}
                  </small>
                </span>
                <Settings size={17} />
              </button>
            </div>
          </aside>
          <div className="shell">
            <header className="topbar">
              <div>
                <button
                  className="mobile-menu"
                  aria-label="Toggle navigation"
                  onClick={() => setMenu(!menu)}
                >
                  {menu ? <X /> : <Menu />}
                </button>
                <span className="breadcrumb">
                  Workspace <ChevronRight size={14} /> <b>{page}</b>
                </span>
              </div>
              <div className="top-actions">
                <span className="demo-badge">
                  <i /> Rule-based demo
                </span>
                <button
                  className="icon-button"
                  aria-label="Toggle theme"
                  onClick={() => (
                    localStorage.setItem(
                      "skillbridge-theme",
                      dark ? "light" : "dark",
                    ),
                    setDark(!dark)
                  )}
                >
                  <Moon size={18} />
                </button>
                <span className="avatar small-avatar">
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
              </div>
            </header>
            <main className="content">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">YOUR CAREER, IN MOTION</span>
                  <h1>
                    {page === "Overview"
                      ? `Let's build your next chapter, ${p.name}.`
                      : page}
                  </h1>
                  <p>
                    {page === "Overview"
                      ? "Small steps today. Bigger opportunities tomorrow. Here's your starting point."
                      : "A focused space to turn your potential into progress."}
                  </p>
                </div>
                {page === "Overview" && (
                  <button
                    className="secondary"
                    onClick={() => go("Readiness report")}
                  >
                    <FileText size={16} /> View report{" "}
                    <ArrowUpRight size={16} />
                  </button>
                )}
              </div>
              {page === "Overview" && (
                <>
                  <section className="hero-panel">
                    <div>
                      <span className="hero-tag">
                        <Sparkles size={14} /> YOUR PERSONAL GROWTH PLAN
                      </span>
                      <h2>
                        The right skills.
                        <br />A more confident you.
                      </h2>
                      <p>
                        You're working toward a {p.role.toLowerCase()} role.
                        <br />
                        Let's turn your next skill gap into your next strength.
                      </p>
                      <button
                        className="white-button"
                        onClick={() => go("Learning roadmap")}
                      >
                        Continue your journey <ArrowRight size={17} />
                      </button>
                    </div>
                    <div className="hero-art">
                      <div className="orbit orbit-one" />
                      <div className="orbit orbit-two" />
                      <div className="art-card art-top">
                        <Check size={18} />
                        <span>One step closer</span>
                      </div>
                      <div className="art-center">
                        <GraduationCap size={58} />
                      </div>
                      <div className="art-card art-bottom">
                        <TrendingUp size={20} />
                        <div>
                          <b>Your potential</b>
                          <small>Always growing</small>
                        </div>
                      </div>
                      <span className="spark s1">✦</span>
                      <span className="spark s2">✦</span>
                    </div>
                  </section>
                  <div className="stats-grid">
                    {[
                      [
                        Target,
                        "Career readiness",
                        r.overall + " / 100",
                        "Your four-part snapshot",
                      ],
                      [
                        AudioLines,
                        "Interviews completed",
                        p.history.filter((x) => x.kind === "Interview").length,
                        "Practice builds confidence",
                      ],
                      [
                        BookOpen,
                        "Roadmap progress",
                        Math.round(
                          (p.completed.filter((s) => gap.needed.includes(s))
                            .length /
                            8) *
                            100,
                        ) + "%",
                        "Make room for one more skill",
                      ],
                      [
                        Flame,
                        "Learning streak",
                        learningStreak(p.history)
                          ? learningStreak(p.history) + " days"
                          : "Start today",
                        "Build a daily habit",
                      ],
                    ].map(([Icon, label, value, caption]) => {
                      const I = Icon as typeof Target;
                      return (
                        <section className="stat card" key={String(label)}>
                          <div className="stat-label">
                            <span>{String(label)}</span>
                            <I size={19} />
                          </div>
                          <strong>{String(value)}</strong>
                          <small>{String(caption)}</small>
                        </section>
                      );
                    })}
                  </div>
                  <div className="dashboard-grid">
                    {card(
                      "Your readiness breakdown",
                      <>
                        <div className="section-sub">
                          Four perspectives. One clearer picture.
                        </div>
                        <div className="chart">
                          <ResponsiveContainer width="100%" height={210}>
                            <BarChart
                              data={Object.entries(r.scores).map(
                                ([name, score]) => ({ name, score }),
                              )}
                              barSize={32}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="var(--line)"
                              />
                              <XAxis
                                dataKey="name"
                                tick={{ fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <YAxis
                                domain={[0, 100]}
                                tick={{ fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <Tooltip />
                              <Bar
                                isAnimationActive={false}
                                dataKey="score"
                                fill="#55785f"
                                radius={[5, 5, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="chart-note">
                          <span className="dot" /> Your actual progress{" "}
                          <span>Unassessed areas start at 0</span>
                        </div>
                      </>,
                    )}
                    {card(
                      "Your next best steps",
                      <div className="steps">
                        {[
                          [
                            "01",
                            "Discover your skill gaps",
                            "Start with what you already know.",
                            "Skill gaps",
                          ],
                          [
                            "02",
                            "Try a mock interview",
                            "Build a confident, structured answer.",
                            "Mock interview",
                          ],
                          [
                            "03",
                            "Give your resume a fresh look",
                            "Make your experience easier to see.",
                            "Resume studio",
                          ],
                        ].map(([n, t, d, dest]) => (
                          <button key={n} onClick={() => go(dest)}>
                            <span className="step-number">{n}</span>
                            <span>
                              <b>{t}</b>
                              <small>{d}</small>
                            </span>
                            <ChevronRight size={18} />
                          </button>
                        ))}
                      </div>,
                    )}
                    {card(
                      "Your preparation toolkit",
                      <div className="tool-grid">
                        {[
                          [
                            AudioLines,
                            "Mock interview",
                            "Find your voice. Build your confidence.",
                          ],
                          [
                            FileText,
                            "Resume studio",
                            "Tell your story with more impact.",
                          ],
                          [Code2, "Practice lab", "Sharpen the fundamentals."],
                        ].map(([Icon, title, desc]) => {
                          const I = Icon as typeof Target;
                          return (
                            <button
                              key={String(title)}
                              onClick={() => go(String(title))}
                            >
                              <I size={23} />
                              <h4>{String(title)}</h4>
                              <p>{String(desc)}</p>
                              <span>
                                Get started <ArrowUpRight size={15} />
                              </span>
                            </button>
                          );
                        })}
                      </div>,
                      "wide",
                    )}
                    {card(
                      "Recent activity",
                      p.history.length ? (
                        <div className="activity">
                          {p.history.slice(0, 5).map((e, i) => (
                            <div key={i}>
                              <span className="activity-icon">
                                <Check size={16} />
                              </span>
                              <span>
                                <b>{e.kind} completed</b>
                                <small>
                                  {e.detail} ·{" "}
                                  {new Date(e.date).toLocaleDateString()}
                                </small>
                              </span>
                              <strong>{e.score}%</strong>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty">
                          <Trophy size={28} />
                          <h4>Your story starts here</h4>
                          <p>
                            Complete your first assessment to see your progress.
                          </p>
                          <button
                            className="text-button"
                            onClick={() => go("Skill gaps")}
                          >
                            Take the first step <ArrowRight size={15} />
                          </button>
                        </div>
                      ),
                      "wide",
                    )}
                  </div>
                </>
              )}
              {page === "Mock interview" && (
                <div className="two-col">
                  {card(
                    "Set the scene",
                    <>
                      {roleSelect}
                      <label className="field">
                        Experience level
                        <select
                          value={level}
                          onChange={(e) => {
                            setLevel(e.target.value);
                            setFeedback(null);
                          }}
                        >
                          {["Beginner", "Intermediate", "Advanced"].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        Interview type
                        <select
                          value={type}
                          onChange={(e) => {
                            setType(e.target.value);
                            setFeedback(null);
                          }}
                        >
                          <option>Technical</option>
                          <option>HR</option>
                        </select>
                      </label>
                      <label className="check-row">
                        <input
                          type="checkbox"
                          checked={live}
                          onChange={(e) => setLive(e.target.checked)}
                        />
                        Use live AI (signed-in, configured server only; sends
                        answer to OpenAI)
                      </label>
                      <div className="notice">
                        Demo uses a simple rubric for examples, trade-offs,
                        testing, and answer length. It cannot verify technical
                        correctness.
                      </div>
                    </>,
                  )}
                  {card(
                    `Question ${index + 1}`,
                    <>
                      <h2 className="question">
                        {question(p.role, type, index, level)}
                      </h2>
                      <label className="field">
                        Your answer
                        <textarea
                          value={answer}
                          maxLength={6000}
                          onChange={(e) => setAnswer(e.target.value)}
                          placeholder="Walk through your thinking. Include an example and explain your choices."
                          rows={7}
                        />
                      </label>
                      <button
                        disabled={busy || !answer.trim()}
                        className="primary"
                        onClick={async () => {
                          if (live) {
                            setBusy(true);
                            try {
                              const data = await api("/interview", "POST", {
                                role: p.role,
                                type,
                                level,
                                index,
                                answer,
                                live: true,
                              });
                              setLiveFeedback(data.feedback);
                              notify(
                                "Live AI feedback received. It does not contribute to rubric scores.",
                              );
                            } catch (e) {
                              notify((e as Error).message);
                            } finally {
                              setBusy(false);
                            }
                            return;
                          }
                          const f = evaluate(answer);
                          setFeedback(f);
                          record("Interview", f.score, `${type} · ${p.role}`);
                          notify("Interview answer saved.");
                        }}
                      >
                        {busy ? "Evaluating…" : "Evaluate answer"}{" "}
                        <ArrowRight size={16} />
                      </button>
                      {liveFeedback && (
                        <div className="notice">
                          <b>Live OpenAI feedback</b>
                          <p>{liveFeedback}</p>
                        </div>
                      )}
                      {feedback && (
                        <div className="feedback">
                          <span className="score-pill">
                            {feedback.score}/100 · {feedback.mode}
                          </span>
                          <h4>What worked</h4>
                          {feedback.strengths.length ? (
                            feedback.strengths.map((t) => <p key={t}>✓ {t}</p>)
                          ) : (
                            <p>
                              Your answer is saved. Add more detail to show your
                              thinking.
                            </p>
                          )}
                          <h4>Make it stronger</h4>
                          {feedback.improvements.map((t) => (
                            <p key={t}>{t}</p>
                          ))}
                          <details>
                            <summary>See a sample answer structure</summary>
                            <p>{feedback.sample}</p>
                          </details>
                          <button
                            className="secondary"
                            onClick={() => {
                              setIndex(index + 1);
                              setAnswer("");
                              setFeedback(null);
                              setLiveFeedback("");
                            }}
                          >
                            Next question <ArrowRight size={16} />
                          </button>
                          <button
                            className="text-button"
                            onClick={() => go("Readiness report")}
                          >
                            Finish & view report
                          </button>
                        </div>
                      )}
                    </>,
                  )}
                </div>
              )}
              {page === "Resume studio" && (
                <div className="two-col">
                  {card(
                    "Make your experience count",
                    <>
                      {roleSelect}
                      <label className="upload">
                        Choose a PDF (max 5 MB, 10 pages)
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) => void pdf(e.target.files?.[0])}
                        />
                      </label>
                      <label className="field">
                        Resume text
                        <textarea
                          rows={9}
                          maxLength={20000}
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          placeholder="Paste your resume, or extract text from a PDF…"
                        />
                      </label>
                      <label className="field">
                        Job description (optional)
                        <textarea
                          rows={4}
                          maxLength={6000}
                          value={jd}
                          onChange={(e) => setJd(e.target.value)}
                          placeholder="Paste the job's requirements for a closer comparison…"
                        />
                      </label>
                      <button
                        className="primary"
                        disabled={busy || text.trim().length < 30}
                        onClick={() => {
                          const a = resumeAnalysis(text, jd, p.role);
                          setAnalysis(a);
                          record("Resume", a.score, p.role);
                          notify(
                            "Analysis complete. Resume text was not saved.",
                          );
                        }}
                      >
                        {busy ? "Reading PDF…" : "Analyze resume"}{" "}
                        <Sparkles size={16} />
                      </button>
                      <p className="privacy">
                        <ShieldCheck size={15} /> Resume content stays in this
                        browser. Only the score is saved.
                      </p>
                    </>,
                  )}
                  {card(
                    "Your resume feedback",
                    analysis ? (
                      <>
                        <div className="large-score">
                          {analysis.score}
                          <small>/100</small>
                        </div>
                        <p className="notice">
                          {analysis.notice} · {analysis.mode}
                        </p>
                        <h4>Skills found</h4>
                        <div className="chips">
                          {analysis.found.map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                        <h4>Keywords to consider</h4>
                        <div className="chips muted">
                          {analysis.missing.map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                        <p>
                          Include keywords only when they truthfully reflect
                          your experience.
                        </p>
                        <h4>Suggested improvements</h4>
                        {analysis.tips.length ? (
                          analysis.tips.map((t) => <p key={t}>→ {t}</p>)
                        ) : (
                          <p>
                            Your resume includes the basic content signals.
                            Review clarity and accuracy manually.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="empty">
                        <FileText size={35} />
                        <h4>A fresh perspective on your resume</h4>
                        <p>
                          Add at least 30 characters to get keyword coverage and
                          actionable content suggestions.
                        </p>
                      </div>
                    ),
                  )}
                </div>
              )}
              {page === "Skill gaps" && (
                <div className="two-col">
                  {card(
                    "Start with what you know",
                    <>
                      {roleSelect}
                      <p>
                        Select skills you can demonstrate in a project or
                        interview.
                      </p>
                      <div className="skill-options">
                        {gap.needed.map((s) => (
                          <label className="skill-option" key={s}>
                            <input
                              type="checkbox"
                              checked={p.skills.includes(s)}
                              onChange={(e) =>
                                update({
                                  ...p,
                                  skills: e.target.checked
                                    ? [...p.skills, s]
                                    : p.skills.filter((v) => v !== s),
                                })
                              }
                            />
                            {s}
                          </label>
                        ))}
                      </div>
                      <button
                        className="primary"
                        onClick={() => {
                          record("Skills", gap.score, p.role);
                          notify("Skill snapshot saved.");
                        }}
                      >
                        Save assessment <Check size={16} />
                      </button>
                    </>,
                  )}
                  {card(
                    "Your opportunity map",
                    <>
                      <div className="large-score">
                        {gap.score}
                        <small>% coverage</small>
                      </div>
                      <p>
                        Self-reported skill coverage, not verified proficiency.
                      </p>
                      <div className="progress-track">
                        <i style={{ width: gap.score + "%" }} />
                      </div>
                      <h4>Focus on these next</h4>
                      {gap.missing.length ? (
                        gap.missing.map((s) => (
                          <div className="road-item" key={s}>
                            <span>{s}</span>
                            <button
                              className="text-button"
                              onClick={() => go("Learning roadmap")}
                            >
                              Learn <ArrowUpRight size={14} />
                            </button>
                          </div>
                        ))
                      ) : (
                        <p>
                          All role skills selected. Validate them with practical
                          projects and interviews.
                        </p>
                      )}
                      <button
                        className="secondary"
                        onClick={() => go("Learning roadmap")}
                      >
                        Build my roadmap <ArrowRight size={16} />
                      </button>
                    </>,
                  )}
                </div>
              )}
              {page === "Learning roadmap" && (
                <>
                  {card(
                    "Your direction",
                    <>
                      {roleSelect}
                      <p>
                        Learn → build a project → verify → mark complete.
                        Completed milestones add demonstrated skills to your
                        profile.
                      </p>
                      <div className="progress-track">
                        <i
                          style={{
                            width:
                              (p.completed.filter((s) => gap.needed.includes(s))
                                .length /
                                8) *
                                100 +
                              "%",
                          }}
                        />
                      </div>
                      <p>
                        {
                          p.completed.filter((s) => gap.needed.includes(s))
                            .length
                        }{" "}
                        of 8 milestones completed
                      </p>
                    </>,
                  )}
                  <div className="roadmap-grid">
                    {["Beginner", "Intermediate", "Advanced"].map((stage, i) =>
                      card(
                        `${i + 1}. ${stage}`,
                        <>
                          {gap.needed
                            .slice(
                              i === 0 ? 0 : i === 1 ? 3 : 6,
                              i === 0 ? 3 : i === 1 ? 6 : 8,
                            )
                            .map((s) => (
                              <div className="milestone" key={s}>
                                <label className="check-row">
                                  <input
                                    type="checkbox"
                                    checked={p.completed.includes(s)}
                                    onChange={(e) => {
                                      update({
                                        ...p,
                                        completed: e.target.checked
                                          ? [...new Set([...p.completed, s])]
                                          : p.completed.filter((v) => v !== s),
                                        skills: e.target.checked
                                          ? [...new Set([...p.skills, s])]
                                          : p.skills,
                                      });
                                      notify(
                                        e.target.checked
                                          ? "Milestone complete. Keep going!"
                                          : "Milestone reopened.",
                                      );
                                    }}
                                  />
                                  <b>{s}</b>
                                </label>
                                <p>
                                  Build a small {s} project. Document one design
                                  decision and add a test or verification
                                  checklist.
                                </p>
                                <a
                                  href={
                                    resources[s] ||
                                    "https://developer.mozilla.org/en-US/docs/Learn_web_development"
                                  }
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  Learning resource <ArrowUpRight size={14} />
                                </a>
                              </div>
                            ))}
                        </>,
                      ),
                    )}
                  </div>
                </>
              )}
              {page === "Practice lab" && (
                <>
                  {card(
                    "Choose your challenge",
                    <div className="filter-row">
                      <label className="field">
                        Topic
                        <select
                          value={topic}
                          onChange={(e) => {
                            setTopic(e.target.value);
                            setSelected(null);
                            setQindex(0);
                          }}
                        >
                          {[
                            "All topics",
                            ...new Set(practice.map((q) => q.topic)),
                          ].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        Difficulty
                        <select
                          value={difficulty}
                          onChange={(e) => {
                            setDifficulty(e.target.value);
                            setSelected(null);
                            setQindex(0);
                          }}
                        >
                          {[
                            "All levels",
                            "Beginner",
                            "Intermediate",
                            "Advanced",
                          ].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    </div>,
                  )}
                  {card(
                    "A little practice goes a long way",
                    q ? (
                      <>
                        <span className="score-pill">
                          {q.topic} · {q.difficulty} ·{" "}
                          {(qindex % quiz.length) + 1}/{quiz.length}
                        </span>
                        <h2 className="question">{q.q}</h2>
                        <div className="answers">
                          {q.options.map((v, i) => (
                            <button
                              disabled={selected !== null}
                              className={
                                selected !== null && i === q.answer
                                  ? "correct"
                                  : selected === i
                                    ? "incorrect"
                                    : ""
                              }
                              key={v}
                              onClick={() => {
                                setSelected(i);
                                record(
                                  "Practice",
                                  i === q.answer ? 100 : 0,
                                  q.topic,
                                );
                              }}
                            >
                              <span>{String.fromCharCode(65 + i)}</span>
                              {v}
                              {selected !== null && i === q.answer && (
                                <Check size={18} />
                              )}
                            </button>
                          ))}
                        </div>
                        {selected !== null && (
                          <div className="feedback">
                            <h4>
                              {selected === q.answer
                                ? "Nicely done."
                                : "A useful learning moment."}
                            </h4>
                            <p>{q.why}</p>
                            <button
                              className="primary"
                              onClick={() => {
                                setQindex(qindex + 1);
                                setSelected(null);
                              }}
                            >
                              Next challenge <ArrowRight size={16} />
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="empty">
                        No questions match these filters. Choose another topic
                        or level.
                      </div>
                    ),
                  )}
                </>
              )}
              {page === "Readiness report" && (
                <>
                  {card(
                    "Your career readiness snapshot",
                    <>
                      <div className="report-top">
                        <div>
                          <div className="large-score">
                            {r.overall}
                            <small>/100</small>
                          </div>
                          <p>
                            {p.name} · {p.role}
                          </p>
                        </div>
                        <button className="primary" onClick={exportReport}>
                          Export report <ArrowUpRight size={16} />
                        </button>
                      </div>
                      <div className="stats-grid">
                        {Object.entries(r.scores).map(([name, score]) => (
                          <div className="mini-stat" key={name}>
                            <small>{name}</small>
                            <strong>{score}%</strong>
                            <div className="progress-track">
                              <i style={{ width: score + "%" }} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="notice">
                        <b>How this score works</b>
                        <p>
                          Interview, resume, practice, and declared skill
                          coverage each contribute 25%. We use your latest
                          result in each area. Unassessed areas count as zero.
                          This is a rule-based coaching estimate, not a hiring
                          prediction or employer ATS score. A single quiz result
                          is a narrow signal; repeated practice and independent
                          review matter.
                        </p>
                      </div>
                      <h4>Your next learning priorities</h4>
                      <div className="chips">
                        {r.missing.map((s) => (
                          <span key={s}>{s}</span>
                        ))}
                      </div>
                      <h4>Assessment history</h4>
                      {p.history.length ? (
                        <div className="activity">
                          {p.history.map((e, i) => (
                            <div key={i}>
                              <span>
                                <b>
                                  {e.kind} · {e.detail}
                                </b>
                                <small>
                                  {new Date(e.date).toLocaleString()}
                                </small>
                              </span>
                              <strong>{e.score}%</strong>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p>
                          No assessments yet. Start with your skills to build a
                          baseline.
                        </p>
                      )}
                    </>,
                  )}
                </>
              )}
              {page === "Settings" && (
                <div className="two-col">
                  {card(
                    "Your profile",
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const data = new FormData(e.currentTarget);
                        update({
                          ...p,
                          name: String(data.get("name")).trim() || p.name,
                        });
                        notify("Profile updated.");
                      }}
                    >
                      <label className="field">
                        Display name
                        <input
                          name="name"
                          defaultValue={p.name}
                          required
                          maxLength={60}
                        />
                      </label>
                      {roleSelect}
                      <button className="primary">Save profile</button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => (
                          localStorage.setItem(
                            "skillbridge-theme",
                            dark ? "light" : "dark",
                          ),
                          setDark(!dark)
                        )}
                      >
                        Switch to {dark ? "light" : "dark"} theme
                      </button>
                      <p className="notice">
                        Local demo progress is stored on this device. Avoid
                        shared computers for personal information.
                      </p>
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Reset all demo progress on this device?",
                            )
                          ) {
                            update(structuredClone(initial));
                            notify("Demo progress reset.");
                          }
                        }}
                      >
                        Reset local progress
                      </button>
                    </form>,
                  )}
                  {card(
                    signed ? "Connected account" : "Save across devices",
                    signed ? (
                      <>
                        <p>
                          Your account is connected. New progress is
                          synchronized.
                        </p>
                        <button
                          className="secondary"
                          onClick={async () => {
                            await api("/logout", "POST");
                            setSigned(false);
                            notify("Signed out. Local demo is available.");
                          }}
                        >
                          Sign out
                        </button>
                      </>
                    ) : (
                      <>
                        <p>
                          Optional accounts require the Express API and MongoDB.
                          The demo works without either.
                        </p>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            setBusy(true);
                            const data = new FormData(e.currentTarget);
                            const action = String(data.get("action"));
                            try {
                              await api("/auth/" + action, "POST", {
                                name: String(data.get("name")),
                                email: String(data.get("email")),
                                password: String(data.get("password")),
                              });
                              const remote = await api("/progress");
                              setSigned(true);
                              if (remote.progress) {
                                setP(remote.progress);
                                localStorage.setItem(
                                  "skillbridge",
                                  JSON.stringify(remote.progress),
                                );
                              }
                              notify("Account connected.");
                            } catch (e) {
                              notify(
                                (e as Error).message ||
                                  "Server unavailable. Use demo mode.",
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          <label className="field">
                            Name
                            <input name="name" required maxLength={60} />
                          </label>
                          <label className="field">
                            Email
                            <input
                              name="email"
                              type="email"
                              required
                              maxLength={254}
                            />
                          </label>
                          <label className="field">
                            Password (12–72 characters)
                            <input
                              name="password"
                              type="password"
                              required
                              minLength={12}
                              maxLength={72}
                            />
                          </label>
                          <label className="field">
                            Action
                            <select name="action">
                              <option value="login">Sign in</option>
                              <option value="register">Create account</option>
                            </select>
                          </label>
                          <button className="primary" disabled={busy}>
                            {busy ? "Connecting…" : "Continue securely"}{" "}
                            <ShieldCheck size={16} />
                          </button>
                        </form>
                      </>
                    ),
                  )}
                </div>
              )}
              <footer>
                <span>SkillBridge AI · Progress over perfection.</span>
                <span>
                  <ShieldCheck size={13} /> Private by design. Transparent by
                  default.
                </span>
              </footer>
            </main>
          </div>
        </>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
