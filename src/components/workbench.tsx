"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Circle,
  LoaderCircle,
  Plug,
  Square,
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
  const status = !backend
    ? "Backend offline"
    : connected
      ? "Codex connected"
      : connecting
        ? "Connecting…"
        : runtime.phase === "error"
          ? "Connection failed"
          : "Codex disconnected";

  return (
    <div className="workbench">
      <header className="site-header">
        <nav className="header-inner" aria-label="Workbench">
          <Link className="brand" href="/" aria-label="HashZen workbench">
            HashZen
          </Link>
          <a
            className="source-link"
            href="https://github.com/HashZenAI/codex-incident-workbench"
            target="_blank"
            rel="noreferrer"
          >
            Source <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </nav>
      </header>

      <main id="workbench-content" tabIndex={-1}>
        <div className="page-heading">
          <div>
            <h1>Incident workbench</h1>
            <p>Connect to your local Codex runtime.</p>
          </div>
          <button
            disabled={!backend || pending}
            className={active ? "button secondary" : "button primary"}
            onClick={() => void control(active ? "disconnect" : "connect")}
          >
            {pending || connecting ? (
              <LoaderCircle size={15} className="spin" aria-hidden="true" />
            ) : active ? (
              <Unplug size={15} aria-hidden="true" />
            ) : (
              <Plug size={15} aria-hidden="true" />
            )}
            {active ? "Disconnect" : "Connect Codex"}
          </button>
        </div>

        <div className="connection-status" role="status">
          <span
            className={`status-dot ${connected && backend ? "online" : ""}`}
            aria-hidden="true"
          />
          <span>{status}</span>
          <span className="connection-scope">Connection check only</span>
        </div>
        {error && (
          <p role="alert" className="request-error">
            {error}
          </p>
        )}

        <section className="activity" aria-labelledby="activity-title">
          <div className="section-heading">
            <h2 id="activity-title">Activity</h2>
            {runtime.events.length > 0 && (
              <span className="event-count">
                {runtime.events.length}{" "}
                {runtime.events.length === 1 ? "event" : "events"}
              </span>
            )}
          </div>
          <div role="log" aria-live="polite" aria-relevant="additions text">
            {runtime.events.length === 0 ? (
              <div className="empty-activity">
                <p>No activity yet.</p>
                <span>Connection events will appear here.</span>
              </div>
            ) : (
              <ol className="events">
                {runtime.events.map((event) => (
                  <li key={event.id}>
                    <details className={`event event-${event.kind}`}>
                      <summary>
                        <span className="event-icon" aria-hidden="true">
                          {event.kind === "success" ? (
                            <Check size={15} />
                          ) : event.kind === "error" ? (
                            <Square size={12} />
                          ) : (
                            <Circle size={10} />
                          )}
                        </span>
                        <span className="event-title">{event.title}</span>
                        <time dateTime={event.at}>
                          {new Date(event.at).toLocaleTimeString([], {
                            hour12: false,
                          })}
                        </time>
                        <ChevronRight
                          className="disclosure-arrow"
                          size={14}
                          aria-hidden="true"
                        />
                      </summary>
                      <p>{event.detail}</p>
                    </details>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <details className="runtime-details">
          <summary>
            <ChevronRight
              className="disclosure-arrow"
              size={14}
              aria-hidden="true"
            />
            Connection details
          </summary>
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
              <dt>Backend</dt>
              <dd>{backend ? "Online" : "Offline"}</dd>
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
          </dl>
          <p>
            No model calls, code execution or remote writes are enabled.
            Activity clears when the backend restarts.
          </p>
        </details>
      </main>
    </div>
  );
}
