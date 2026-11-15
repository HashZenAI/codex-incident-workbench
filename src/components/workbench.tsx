"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronRight,
  Circle,
  Command,
  FlaskConical,
  GitPullRequest,
  Layers3,
  LoaderCircle,
  Plug,
  Radio,
  ShieldCheck,
  Square,
  Terminal,
  Unplug,
} from "lucide-react";
import type { RuntimeSnapshot } from "@/shared/runtime";

const initial: RuntimeSnapshot = {
  phase: "disconnected",
  auth: "unknown",
  events: [],
};

export function Workbench() {
  const [runtime, setRuntime] = useState(initial);
  const [backend, setBackend] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const events = new EventSource("/api/events");
    events.onmessage = (event) => {
      try {
        setRuntime(JSON.parse(event.data) as RuntimeSnapshot);
        setBackend(true);
      } catch {
        setError("The backend returned an unreadable update.");
      }
    };
    events.onerror = () => setBackend(false);
    return () => events.close();
  }, []);

  async function control(action: "connect" | "disconnect") {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/runtime/${action}`, {
        method: "POST",
      });
      if (!response.ok)
        throw new Error("The backend could not accept this request.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Connection request failed.",
      );
    } finally {
      setPending(false);
    }
  }

  const connected = runtime.phase === "connected";
  const connecting = runtime.phase === "connecting";
  const active = connected || connecting;

  return (
    <div className="workbench">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="HashZen workbench">
          HashZen
        </Link>
        <div className="sidebar-label">RESEARCH WORKSPACE</div>
        <nav aria-label="Workbench">
          <Link className="nav-active" href="/" aria-current="page">
            <Layers3 size={17} aria-hidden="true" /> Incident workbench{" "}
            <span>01</span>
          </Link>
        </nav>
        <div className="sidebar-project">
          <span className="status-dot" /> Active experiment
        </div>
        <div className="sidebar-bottom">
          <FlaskConical size={18} />
          <p>
            Built to investigate.
            <br />
            <strong>Designed to be inspected.</strong>
          </p>
          <a
            href="https://github.com/HashZenAI/codex-incident-workbench"
            target="_blank"
            rel="noreferrer"
          >
            View source <ArrowUpRight size={14} />
          </a>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div>
            Experiments <ChevronRight size={14} />
            <strong>Incident workbench</strong>
          </div>
          <span className="local-badge">
            <span className={`status-dot ${backend ? "online" : "offline"}`} />
            {backend ? "Local backend online" : "Connecting to backend"}
          </span>
        </header>
        <main id="workbench-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> EXPERIMENT 01 / FOUNDATION
              </div>
              <h1>From incident to insight.</h1>
              <p>
                A developer-controlled workspace for investigating bugs with
                Codex.
              </p>
            </div>
            <span className="outline-badge">
              <ShieldCheck size={14} /> Local environment
            </span>
          </div>

          <section className="journey" aria-label="Workflow milestones">
            {[
              {
                number: "01",
                title: "Connect runtime",
                subtitle: "Current milestone",
                current: true,
              },
              {
                number: "02",
                title: "Investigate incident",
                subtitle: "Next milestone",
              },
              { number: "03", title: "Review & validate", subtitle: "Planned" },
              { number: "04", title: "Approve a PR", subtitle: "Planned" },
            ].map((step) => (
              <div
                key={step.number}
                className={
                  step.current ? "journey-step current" : "journey-step"
                }
              >
                <span className="step-number">{step.number}</span>
                <div>
                  <strong>{step.title}</strong>
                  <small>{step.subtitle}</small>
                </div>
                {step.current && <span className="step-indicator" />}
              </div>
            ))}
          </section>

          <div className="workspace-grid">
            <div className="primary-column">
              <section className="panel runtime-panel">
                <div className="panel-heading">
                  <div>
                    <Terminal size={17} />
                    <h2>Codex runtime</h2>
                  </div>
                  <span className={`phase phase-${runtime.phase}`}>
                    {connecting && <LoaderCircle size={12} className="spin" />}
                    {runtime.phase}
                  </span>
                </div>
                <div className="runtime-body">
                  <div className={`runtime-symbol ${connected ? "ready" : ""}`}>
                    <Command size={30} />
                  </div>
                  <div>
                    <h3>
                      {connected
                        ? "The harness is connected."
                        : connecting
                          ? "Establishing a connection…"
                          : "Connect the engine behind the workflow."}
                    </h3>
                    <p>
                      Check the local Codex connection and watch the handshake
                      below. This check starts no investigation and makes no
                      model calls.
                    </p>
                  </div>
                </div>
                <div className="runtime-actions">
                  <button
                    disabled={!backend || pending}
                    className={active ? "button secondary" : "button primary"}
                    onClick={() =>
                      void control(active ? "disconnect" : "connect")
                    }
                  >
                    {pending ? (
                      <LoaderCircle size={15} className="spin" />
                    ) : active ? (
                      <Unplug size={15} />
                    ) : (
                      <Plug size={15} />
                    )}
                    {active ? "Disconnect runtime" : "Connect to Codex"}
                  </button>
                  <span>
                    <ShieldCheck size={14} /> Connection check only
                  </span>
                </div>
                {error && (
                  <p role="alert" className="request-error">
                    {error}
                  </p>
                )}
              </section>

              <section
                className="panel activity-panel"
                aria-labelledby="activity-title"
              >
                <div className="panel-heading">
                  <div>
                    <Radio size={17} />
                    <h2 id="activity-title">Connection activity</h2>
                  </div>
                  <span className="live-indicator">
                    <span
                      className={`status-dot ${backend ? "online" : "offline"}`}
                    />
                    {backend ? "Live stream" : "Stream offline"}
                  </span>
                </div>
                <div
                  className="activity-content"
                  role="log"
                  aria-live="polite"
                  aria-relevant="additions text"
                >
                  {runtime.events.length === 0 ? (
                    <div className="empty-activity">
                      <div className="empty-icon">
                        <Terminal size={23} />
                      </div>
                      <h3>Nothing running. Everything visible.</h3>
                      <p>
                        Connect Codex to see real connection events here.
                        <br />
                        No sample executions or simulated results.
                      </p>
                      <span>
                        <ArrowDown size={13} /> Events appear in chronological
                        order
                      </span>
                    </div>
                  ) : (
                    <ol className="events">
                      {runtime.events.map((event) => (
                        <li key={event.id}>
                          <div className={`event-icon ${event.kind}`}>
                            {event.kind === "success" ? (
                              <Check size={13} />
                            ) : event.kind === "error" ? (
                              <Square size={11} />
                            ) : (
                              <Circle size={10} />
                            )}
                          </div>
                          <div>
                            <strong>{event.title}</strong>
                            <p>{event.detail}</p>
                          </div>
                          <time dateTime={event.at}>
                            {new Date(event.at).toLocaleTimeString([], {
                              hour12: false,
                            })}
                          </time>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
                <div className="panel-footer">
                  <span>{runtime.events.length} observed events</span>
                  <span>Session-local · resets with backend</span>
                </div>
              </section>
            </div>

            <aside className="detail-column">
              <section className="panel inspector">
                <div className="panel-heading">
                  <div>
                    <Layers3 size={16} />
                    <h2>Harness inspector</h2>
                  </div>
                  <span className="tiny-label">READOUT</span>
                </div>
                <dl>
                  <div>
                    <dt>Engine</dt>
                    <dd>Codex app-server</dd>
                  </div>
                  <div>
                    <dt>Transport</dt>
                    <dd>Local stdio / JSONL</dd>
                  </div>
                  <div>
                    <dt>Authentication</dt>
                    <dd>
                      {runtime.auth === "unknown"
                        ? "Not checked"
                        : runtime.auth === "none"
                          ? "Not signed in"
                          : runtime.auth}
                    </dd>
                  </div>
                  <div>
                    <dt>Model turns</dt>
                    <dd>Disabled</dd>
                  </div>
                  <div>
                    <dt>Execution policy</dt>
                    <dd>No execution enabled</dd>
                  </div>
                  <div>
                    <dt>Remote writes</dt>
                    <dd>Unavailable</dd>
                  </div>
                </dl>
                <div className="inspector-note">
                  <ShieldCheck size={16} />
                  <p>
                    Only connection status is exposed. Credentials and private
                    runtime output stay off this screen.
                  </p>
                </div>
              </section>
              <section className="panel context-panel">
                <div className="panel-heading">
                  <div>
                    <GitPullRequest size={16} />
                    <h2>Workflow context</h2>
                  </div>
                </div>
                <p className="context-intro">
                  The next layer connects the investigation to real engineering
                  evidence.
                </p>
                {[
                  "Customer report",
                  "Linear issue",
                  "Sentry evidence",
                  "Repository & patch",
                ].map((item) => (
                  <div className="integration" key={item}>
                    <span>{item}</span>
                    <small>Not connected</small>
                  </div>
                ))}
                <div className="context-note">No incident selected</div>
              </section>
            </aside>
          </div>
          <footer className="page-footer">
            <span>HASHZEN / APPLIED AI RESEARCH</span>
            <span>
              Observe the work. Review the evidence. Control the outcome.
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
