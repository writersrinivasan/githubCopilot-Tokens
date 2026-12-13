"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Check, CheckCircle2,
  ChevronDown, Circle, Clock3, Code2, Copy, ExternalLink, Gauge, Layers3,
  Lightbulb, LockKeyhole, Menu, MessageCircle, Pause, Play, RotateCcw,
  Send, Sparkles, Target, Timer, WandSparkles, X, Zap
} from "lucide-react";
import { labs, resources } from "../lib/workshop";

const initialMetrics = { uncached: "", cached: "", output: "", inputRate: "", cachedRate: "", outputRate: "", successes: "" };
const metricFields = [
  ["uncached", "Uncached input tokens", "e.g. 12000"],
  ["cached", "Cached input tokens", "e.g. 3000"],
  ["output", "Output tokens", "e.g. 2000"],
  ["inputRate", "Uncached input / 1M", "USD"],
  ["cachedRate", "Cached input / 1M", "USD"],
  ["outputRate", "Output / 1M", "USD"],
  ["successes", "Successful tasks", "e.g. 1"],
];

function useStoredState(key, initial) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) setValue(JSON.parse(saved));
    } catch (error) {
      console.warn("Could not read saved workshop progress.", error);
    }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.warn("Could not save workshop progress.", error); }
  }, [key, ready, value]);
  return [value, setValue];
}

function CopyButton({ value, label = "Copy prompt" }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(true);
    }
  }
  return <button className="copy-button" onClick={copy}><Copy size={14} /> {error ? "Select text to copy" : copied ? "Copied!" : label}</button>;
}

function AppTimer({ labId }) {
  const [seconds, setSeconds] = useState(30 * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => { setSeconds(30 * 60); setRunning(false); }, [labId]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((value) => {
      if (value <= 1) { setRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [running]);
  const display = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return <div className="timer-control">
    <Timer size={17} /><strong>{display}</strong>
    <button aria-label={running ? "Pause timer" : "Start timer"} onClick={() => setRunning(!running)}>{running ? <Pause size={15} /> : <Play size={15} />}</button>
    <button aria-label="Reset timer" onClick={() => { setRunning(false); setSeconds(1800); }}><RotateCcw size={14} /></button>
  </div>;
}

function Coach({ lab, onClose }) {
  const [provider, setProvider] = useState("groq");
  const [model, setModel] = useState("llama-3.3-70b-versatile");
  const [apiKey, setApiKey] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function ask(event) {
    event.preventDefault();
    setError(""); setAnswer(""); setLoading(true);
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, model, apiKey, question, labId: lab.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not reach the coach.");
      setAnswer(data.answer);
    } catch (err) {
      setError(err.message || "Could not reach the coach.");
    } finally { setLoading(false); }
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="coach-modal" role="dialog" aria-modal="true" aria-labelledby="coach-title">
      <div className="modal-heading"><div className="coach-icon"><Sparkles size={20} /></div><div><span className="eyebrow purple">YOUR WORKSHOP SIDEKICK</span><h2 id="coach-title">Ask the AI mentor</h2></div><button className="icon-button close" onClick={onClose} aria-label="Close AI mentor"><X size={20} /></button></div>
      <p className="muted">Get unstuck on <strong>{lab.title}</strong>. Your mentor knows the exercise, not your files or Copilot usage.</p>
      <form onSubmit={ask} className="coach-form">
        <div className="form-row"><label>Provider<select value={provider} onChange={(e) => { setProvider(e.target.value); setModel(e.target.value === "groq" ? "llama-3.3-70b-versatile" : "gpt-4o-mini"); setApiKey(""); }}><option value="groq">Groq</option><option value="openai">OpenAI</option></select></label><label>Model<input value={model} onChange={(e) => setModel(e.target.value)} required maxLength={120} /></label></div>
        <label>API key<input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" placeholder={`Enter your ${provider === "groq" ? "Groq" : "OpenAI"} API key`} required /></label>
        <p className="privacy"><LockKeyhole size={14} /> Key stays in this open panel and is sent to this app server and your chosen provider with each request. It is not saved by the app. Use a trusted deployment; don’t send secrets in questions.</p>
        <label>Your question<textarea value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={4000} placeholder="How can I make this prompt more focused?" required rows={3} /></label>
        <button className="primary-button coach-submit" disabled={loading}>{loading ? "Thinking…" : <>Ask mentor <Send size={15} /></>}</button>
      </form>
      {error && <div className="error-box" role="alert">{error}</div>}
      {answer && <div className="coach-answer"><span className="eyebrow purple"><Sparkles size={13} /> MENTOR'S RESPONSE</span><p>{answer}</p></div>}
    </section>
  </div>;
}

function ResourceCard({ item, compact = false }) {
  return <a className={`resource-card ${compact ? "compact" : ""}`} href={item.url} target="_blank" rel="noreferrer">
    <div className="resource-icon"><BookOpen size={17} /></div>
    <div><span className="resource-type">{item.type}</span><h3>{item.title}</h3>{!compact && <><p>{item.description}</p><small>{item.use}</small></>}</div>
    <ArrowUpRight size={17} className="resource-arrow" />
  </a>;
}

function Scorecard({ metrics, setMetrics }) {
  const values = metricFields.map(([key]) => metrics[key]);
  const complete = values.every((value) => value !== "" && Number.isFinite(Number(value)) && Number(value) >= 0) && Number(metrics.successes) > 0;
  const cost = complete ? (Number(metrics.uncached) * Number(metrics.inputRate) + Number(metrics.cached) * Number(metrics.cachedRate) + Number(metrics.output) * Number(metrics.outputRate)) / 1000000 : null;
  return <section className="view-content">
    <div className="section-heading"><div><span className="eyebrow purple">MAKE THE INVISIBLE VISIBLE</span><h2>Measure what matters.</h2><p>A useful scorecard combines cost with quality. Enter observed values for one comparable run.</p></div><div className="section-art"><Gauge size={28} /></div></div>
    <div className="score-layout"><div className="panel score-form"><h3>Run inputs</h3><p className="muted">Use actual usage and rates when available. Leave unknown values blank; use 0 only when verified.</p><div className="metric-grid">{metricFields.map(([key, label, placeholder]) => <label key={key}>{label}<input type="number" min="0" step="any" placeholder={placeholder} value={metrics[key]} onChange={(e) => setMetrics({ ...metrics, [key]: e.target.value })} /></label>)}</div><p className="privacy">If reported input includes cached tokens, subtract cached tokens first to avoid double counting. Use the same currency for all rates.</p></div>
      <div className="score-result"><span className="eyebrow">ESTIMATED API COST</span><div className="cost">{complete ? `$${cost.toFixed(4)}` : "—"}</div><p>{complete ? `$${(cost / Number(metrics.successes)).toFixed(4)} per successful task` : "Add all fields to calculate cost per successful task."}</p><div className="score-divider" /><strong>Keep the quality bar</strong><p>Record test outcome, elapsed time, retries, model and usage source alongside each run. Compare only equivalent tasks.</p><small>Illustrative API-rate calculation, not a Copilot bill. Copilot plans and premium requests may be billed differently. Reasoning tokens may be included in output; check your provider’s accounting.</small></div></div>
  </section>;
}

export default function Home() {
  const [activeId, setActiveId] = useState("01");
  const [view, setView] = useState("overview");
  const [coachOpen, setCoachOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checks, setChecks] = useStoredState("tokenwise-checks-v1", {});
  const [metrics, setMetrics] = useStoredState("tokenwise-metrics-v1", initialMetrics);
  const lab = labs.find((item) => item.id === activeId) || labs[0];
  const completed = labs.filter((item) => item.evidence.every((_, index) => checks[`${item.id}-${index}`])).length;
  function navigate(next) { setView(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function selectLab(id) { setActiveId(id); navigate("lab"); }
  const nav = [
    { id: "overview", label: "Workshop overview", icon: Layers3 },
    { id: "lab", label: "Hands-on labs", icon: Code2 },
    { id: "resources", label: "Resource library", icon: BookOpen },
    { id: "scorecard", label: "Measurement lab", icon: Gauge },
  ];
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Zap size={19} fill="currentColor" /></div><div><strong>tokenwise<span>.</span></strong><small>THE AGENT EFFICIENCY LAB</small></div><button className="mobile-close icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19} /></button></div>
      <div className="side-label">YOUR WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => navigate(id)} className={view === id ? "active" : ""}><Icon size={18} /><span>{label}</span>{id === "lab" && <span className="nav-count">06</span>}</button>)}</nav>
      <div className="side-label journey-label">THE LEARNING JOURNEY</div>
      <div className="journey-list">{labs.map((item) => <button key={item.id} className={view === "lab" && activeId === item.id ? "selected" : ""} onClick={() => selectLab(item.id)}><span className={`journey-dot ${item.color}`} /><span>{item.title}</span><small>{item.id}</small></button>)}</div>
      <div className="sidebar-bottom"><div className="progress-title"><span>Your progress</span><strong>{completed}/6 labs</strong></div><div className="progress-track"><span style={{ width: `${completed / 6 * 100}%` }} /></div><p>Small steps. Smarter agents.</p></div>
    </aside>
    {menuOpen && <button className="mobile-overlay" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}
    <main className="main">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21} /></button><span className="breadcrumb">WORKSHOP <span>/</span> <strong>{view === "overview" ? "OVERVIEW" : view === "lab" ? `LAB ${lab.id}` : view === "resources" ? "RESOURCES" : "MEASUREMENT"}</strong></span></div><div className="top-actions"><span className="live-pill"><span /> SELF-PACED & MENTOR-LED</span><button className="top-coach" onClick={() => setCoachOpen(true)}><Sparkles size={15} /> <span>Ask AI mentor</span></button></div></header>
      {view === "overview" && <div className="overview">
        <section className="hero">
          <div className="hero-copy"><div className="hero-kicker"><span className="sparkle-pill"><Sparkles size={14} /> THE HANDS-ON WORKSHOP</span><span className="hero-edition">2026 EDITION</span></div>
            <h1>Better context.<br /><span>Brilliant agents.</span></h1>
            <p>Make every token count. A practical, 3-hour journey to building smarter workflows with your coding agent.</p>
            <div className="hero-actions"><button className="dark-button" onClick={() => selectLab("01")}>Start the journey <ArrowRight size={17} /></button><button className="text-button" onClick={() => navigate("resources")}>Explore resources <ArrowUpRight size={16} /></button></div>
            <div className="hero-meta"><span><Clock3 size={15} /> 3 hours</span><span><Layers3 size={15} /> 6 hands-on labs</span><span><Target size={15} /> Real-world scenarios</span></div>
          </div>
          <div className="hero-visual" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="floating-card card-top"><div className="mini-icon"><Sparkles size={16} /></div><div><small>CONTEXT QUALITY</small><strong>Looking sharp!</strong></div><span>↗</span></div><div className="visual-core"><div className="core-inner"><Zap size={43} fill="currentColor" /></div></div><div className="floating-card card-bottom"><div className="mini-bars"><i /><i /><i /><i /></div><div><small>THE GOAL</small><strong>Less noise, more signal.</strong></div></div><div className="visual-star star-one">✦</div><div className="visual-star star-two">✳</div><div className="visual-dot" /></div>
        </section>
        <div className="overview-grid"><div className="overview-main">
          <div className="section-heading journey-heading"><div><span className="eyebrow purple">THE ROADMAP</span><h2>Three hours. Six small wins.</h2><p>Real business problems, hands-on from minute one.</p></div><span className="outlined-pill"><Clock3 size={14} /> 30 MIN EACH</span></div>
          <div className="lab-list">{labs.map((item) => <button className="lab-row" key={item.id} onClick={() => selectLab(item.id)}><span className={`lab-number ${item.color}`}>{item.id}</span><span className="lab-info"><span className="lab-category">{item.category}</span><strong>{item.title}</strong><small>{item.subtitle}</small></span><span className="lab-time">{item.time}</span><span className="row-arrow"><ArrowUpRight size={17} /></span></button>)}</div>
        </div><aside className="overview-aside">
          <div className="intro-card"><div className="intro-icon"><Lightbulb size={20} /></div><span className="eyebrow">BEFORE YOU DIVE IN</span><h3>Less lecture.<br />More doing.</h3><p>You're the mentor, not the lecturer. Set the challenge, let pairs experiment, then make space for the “aha!” moments.</p><div className="intro-divider" /><div className="prep-item"><CheckCircle2 size={16} /><span>GitHub Copilot ready to use</span></div><div className="prep-item"><CheckCircle2 size={16} /><span>Node.js 20.9+ & this project</span></div><div className="prep-item"><CheckCircle2 size={16} /><span>Pairs, curiosity & a timer</span></div></div>
          <div className="mentor-card"><div className="mentor-icon"><Sparkles size={19} /></div><div><span className="eyebrow">A LITTLE HELP?</span><h3>Meet your AI mentor.</h3><p>Bring your own key and get a nudge when you need one.</p><button onClick={() => setCoachOpen(true)}>Ask a question <ArrowRight size={15} /></button></div></div>
          <div className="aside-note"><span>✳</span><p><strong>Success is not just fewer tokens.</strong><br />It's a better outcome with the right context.</p></div>
        </aside></div>
      </div>}
      {view === "lab" && <div className="view-content lab-view">
        <div className="lab-topline"><button className="back-link" onClick={() => navigate("overview")}>← All labs</button><AppTimer labId={lab.id} /></div>
        <div className={`lab-banner ${lab.color}`}><div><span className="eyebrow">LAB {lab.id} / {lab.category}</span><h1>{lab.title}<span>.</span></h1><p>{lab.subtitle}</p><div className="banner-tags"><span><Clock3 size={14} /> 30 MINUTES</span><span><Target size={14} /> {lab.time}</span></div></div><div className="banner-number">{lab.id}</div></div>
        <div className="lab-content-grid"><div>
          <div className="panel brief-panel"><span className="eyebrow purple">THE BUSINESS SCENARIO</span><h2>Here's the challenge.</h2><p>{lab.scenario}</p><div className="challenge-box"><Target size={19} /><div><strong>Your mission</strong><p>{lab.challenge}</p></div></div><div className="technique"><Sparkles size={16} /><span><strong>Token technique:</strong> {lab.technique}</span></div></div>
          <div className="panel steps-panel"><div className="panel-heading"><div><span className="eyebrow purple">LEARN BY DOING</span><h2>Your 30-minute playbook</h2></div><span className="outlined-pill"><Clock3 size={14} /> 30 MIN</span></div><div className="steps">{lab.steps.map(([time, title, description], index) => <div className="step" key={time}><div className="step-index">{index + 1}</div><div><div className="step-heading"><strong>{title}</strong><span>{time} MIN</span></div><p>{description}</p></div></div>)}</div></div>
          <div className="panel prompt-panel"><div className="panel-heading"><div><span className="eyebrow purple">READY TO USE</span><h2>A focused prompt</h2></div><CopyButton value={lab.prompt} /></div><p>Paste into your GitHub Copilot chat after opening this project.</p><pre>{lab.prompt}</pre><div className="command-line"><span>RUN THE TEST</span><code>node --test workshop-labs/{lab.file}.test.mjs</code><CopyButton label="Copy" value={`node --test workshop-labs/${lab.file}.test.mjs`} /></div><div className="reset-note"><RotateCcw size={15} /> To return to the intentionally failing starter: <code>npm run reset:lab -- {lab.file}</code>. This overwrites that lab's source file.</div></div>
        </div><aside className="lab-aside">
          <div className="panel mentor-note"><div className="small-icon"><Lightbulb size={18} /></div><span className="eyebrow">MENTOR MOMENT</span><h3>Make the learning stick.</h3><p>{lab.mentor}</p></div>
          <div className="panel evidence-panel"><span className="eyebrow purple">DEFINITION OF DONE</span><h3>Collect the evidence.</h3><p>{lab.outcome}</p>{lab.evidence.map((item, index) => { const key = `${lab.id}-${index}`; return <label className="check-row" key={key}><input type="checkbox" checked={Boolean(checks[key])} onChange={(event) => setChecks({ ...checks, [key]: event.target.checked })} /><span>{item}</span></label>; })}</div>
          <div className="panel linked-resource"><span className="eyebrow purple">GO DEEPER</span><h3>Take it to the source.</h3><ResourceCard item={resources.find((item) => item.id === lab.resource)} compact /></div>
          <button className="next-lab" onClick={() => lab.id === "06" ? navigate("scorecard") : selectLab(labs[Number(lab.id)].id)}><span>{lab.id === "06" ? "OPEN SCORECARD" : "UP NEXT"}<strong>{lab.id === "06" ? "Measure your impact" : labs[Number(lab.id)].title}</strong></span><ArrowRight size={20} /></button>
        </aside></div>
      </div>}
      {view === "resources" && <div className="view-content"><div className="section-heading"><div><span className="eyebrow purple">A CURATED STARTING POINT</span><h2>Good questions need good sources.</h2><p>Go beyond the workshop. Explore official guidance and review community tools before adopting them.</p></div><div className="section-art"><BookOpen size={28} /></div></div><div className="resource-grid">{resources.map((item) => <ResourceCard key={item.id} item={item} />)}</div><div className="resource-notice"><Lightbulb size={19} /><p><strong>Adopt thoughtfully.</strong> Check permissions, data flows, maintenance, licensing and your organization's policies before enabling any tool. Context overhead depends on the environment and configuration.</p></div>
        <div className="guide-heading"><span className="eyebrow purple">THE TAKEAWAY TOOLKIT</span><h2>From source to smarter workflow.</h2><p>Use this quick reference when you return to your own project.</p></div>
        <div className="guide-grid">
          <div className="panel guide-card"><span>01 / UNDERSTAND</span><h3>Follow the tokens</h3><p>Models process tokens, not words. Code, long logs and lockfiles can tokenize unexpectedly. A turn may include instructions, tool definitions and results, conversation history and retrieved files as well as your prompt.</p><p><strong>Try it:</strong> inspect context where supported before and after a test. Separate input, cached input, output and reasoning as your provider reports them; context size is not total usage.</p></div>
          <div className="panel guide-card"><span>02 / FOCUS</span><h3>Retrieve the smallest slice</h3><p>Name the failing test, relevant function and expected behavior. Start with file or symbol search and a short error excerpt; expand only when evidence requires it.</p><p><strong>Use when:</strong> noisy logs, large repositories or repeated generic requests cause unnecessary exploration. Check the full diff and run the test.</p></div>
          <div className="panel guide-card"><span>03 / CHOOSE</span><h3>Route, then verify</h3><p>Auto can choose an available model, but cannot make irrelevant context disappear. Compare equivalent work and escalate when quality, ambiguity or risk demands it.</p><p><strong>Use when:</strong> choosing between routine bounded fixes and complex cross-cutting changes. Record the actual model only if visible.</p></div>
          <div className="panel guide-card"><span>04 / CONTINUE</span><h3>Keep a portable handoff</h3><p>Compact at a natural break if supported, then verify the summary. For a fresh chat, write the goal, files, decisions, test, current state and next action.</p><p><strong>Use when:</strong> switching tasks or handing work to another engineer. Compaction is lossy and may itself consume tokens.</p></div>
          <div className="panel guide-card"><span>05 / EVALUATE</span><h3>Review before enabling</h3><p>In awesome-copilot, search for your task, read the skill or instruction source, and check its trigger, size, permissions and examples. Review MCP data access and plugin contents too.</p><p><strong>Use when:</strong> a repeatable workflow needs specialist guidance. Trial one change, compare available context and test quality; remove what adds no value.</p></div>
          <div className="panel guide-card"><span>06 / CONNECT</span><h3>Search or map?</h3><p>For a known file, direct search is usually cheaper to start. For repeated cross-module questions in a large unfamiliar codebase, investigate Graphify's setup and query options.</p><p><strong>Use when:</strong> tracing dependencies or impact across many files. Budget for graph creation, freshness and privacy; verify graph answers against source.</p></div>
        </div></div>}
      {view === "scorecard" && <Scorecard metrics={metrics} setMetrics={setMetrics} />}
      <footer className="footer"><span>✳ &nbsp; TOKENWISE WORKSHOP</span><span>Made for curious minds & better context.</span></footer>
    </main>
    {coachOpen && <Coach lab={lab} onClose={() => setCoachOpen(false)} />}
  </div>;
}
