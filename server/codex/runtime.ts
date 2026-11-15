import { EventEmitter } from "node:events";
import type { RuntimeSnapshot } from "../../src/shared/runtime.js";
import { CodexClient } from "./client.js";

export class Runtime extends EventEmitter {
  private state: RuntimeSnapshot = {
    phase: "disconnected",
    auth: "unknown",
    events: [],
  };
  private sequence = 0;
  private client: CodexClient | undefined;

  constructor(private readonly createClient = () => new CodexClient()) {
    super();
    this.setMaxListeners(30);
  }

  snapshot(): RuntimeSnapshot {
    return structuredClone(this.state);
  }

  private record(
    title: string,
    detail: string,
    kind: "info" | "success" | "error" = "info",
  ) {
    this.state.events.push({
      id: ++this.sequence,
      at: new Date().toISOString(),
      title,
      detail,
      kind,
    });
    this.state.events = this.state.events.slice(-100);
    this.emit("change", this.snapshot());
  }

  async connect() {
    if (this.state.phase === "connecting" || this.state.phase === "connected")
      return;
    this.state.phase = "connecting";
    this.state.auth = "unknown";
    this.record(
      "Starting Codex",
      "Opening a local app-server process over stdio.",
    );
    const client = this.createClient();
    this.client = client;
    try {
      client.start(() => {
        if (this.client !== client) return;
        this.state.phase = "error";
        this.state.auth = "unknown";
        this.record(
          "Runtime stopped",
          "Codex exited unexpectedly. Check local configuration and permissions.",
          "error",
        );
      });
      await client.request("initialize", {
        clientInfo: {
          name: "hashzen_incident_workbench",
          title: "HashZen Incident Workbench",
          version: "0.1.0",
        },
      });
      if (this.client !== client) return;
      client.notify("initialized");
      this.record(
        "Protocol initialized",
        "Codex acknowledged the workbench connection.",
        "success",
      );
      const account = await client.request("account/read", {
        refreshToken: false,
      });
      if (this.client !== client) return;
      const type = (account as { account?: { type?: unknown } | null })?.account
        ?.type;
      this.state.auth =
        type === "chatgpt" || type === "apiKey"
          ? type
          : type
            ? "other"
            : "none";
      this.state.phase = "connected";
      this.record(
        "Connection ready",
        "Account status checked. No thread or model turn was started.",
        "success",
      );
    } catch (error) {
      if (this.client !== client) return;
      client.stop();
      this.client = undefined;
      this.state.phase = "error";
      this.state.auth = "unknown";
      this.record(
        "Connection failed",
        error instanceof Error ? error.message : "Could not connect to Codex",
        "error",
      );
    }
  }

  disconnect() {
    const client = this.client;
    this.client = undefined;
    client?.stop();
    this.state.phase = "disconnected";
    this.state.auth = "unknown";
    this.record("Disconnected", "The workbench closed its Codex process.");
  }
}
