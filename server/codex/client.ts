import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createInterface } from "node:readline";

type Pending = {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

/** Transport only: no agent loop, tool orchestration, or model turns. */
export class CodexClient {
  private child: ChildProcessWithoutNullStreams | undefined;
  private pending = new Map<number, Pending>();
  private nextId = 0;
  private onExit: (() => void) | undefined;

  constructor(
    private readonly command = process.env.CODEX_BIN || "codex",
    private readonly args = ["app-server", "--listen", "stdio://"],
    private readonly timeoutMs = 10_000,
  ) {}

  start(onExit: () => void) {
    if (this.child) throw new Error("Runtime already started");
    this.onExit = onExit;
    const child = spawn(this.command, this.args, { stdio: "pipe" });
    this.child = child;
    // Diagnostics may contain private paths/configuration; don't forward them to the UI.
    child.stderr.resume();
    child.stdin.on("error", () => this.fail("Runtime input closed"));
    child.once("error", () =>
      this.fail(
        "Could not start Codex. Check CODEX_BIN and local installation.",
      ),
    );
    child.once("exit", () =>
      this.fail(
        "Codex exited. Check local Codex configuration and permissions.",
      ),
    );
    const lines = createInterface({ input: child.stdout });
    child.once("close", () => lines.close());
    lines.on("line", (line) => {
      let message: Record<string, unknown>;
      try {
        const parsed: unknown = JSON.parse(line);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
          return;
        message = parsed as Record<string, unknown>;
      } catch {
        this.fail("Codex returned an invalid protocol message");
        return;
      }
      if (typeof message.method === "string" && message.id !== undefined) {
        // This foundation never starts turns. Fail closed for unexpected requests.
        this.write({
          id: message.id,
          error: {
            code: -32601,
            message: "Unsupported request: no execution is enabled",
          },
        });
        return;
      }
      if (typeof message.id !== "number") return;
      const pending = this.pending.get(message.id);
      if (!pending) return;
      clearTimeout(pending.timer);
      this.pending.delete(message.id);
      if (message.error)
        pending.reject(new Error("Codex rejected the protocol request"));
      else pending.resolve(message.result);
    });
  }

  request(method: string, params: Record<string, unknown>): Promise<unknown> {
    if (!this.child || this.child.killed || this.child.exitCode !== null) {
      return Promise.reject(new Error("Codex is not running"));
    }
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("Codex connection timed out"));
      }, this.timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.write({ id, method, params });
    });
  }

  notify(method: string) {
    this.write({ method, params: {} });
  }

  private write(message: unknown) {
    if (this.child?.stdin.writable)
      this.child.stdin.write(`${JSON.stringify(message)}\n`);
  }

  private fail(message: string) {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(new Error(message));
    }
    this.pending.clear();
    const callback = this.onExit;
    this.onExit = undefined;
    this.child?.kill("SIGTERM");
    callback?.();
  }

  stop() {
    this.onExit = undefined;
    this.fail("Connection closed");
    const child = this.child;
    if (child) {
      child.stdin.end();
      child.kill("SIGTERM");
      const timer = setTimeout(() => {
        if (child.exitCode === null && child.signalCode === null)
          child.kill("SIGKILL");
      }, 1500);
      timer.unref();
      child.once("exit", () => clearTimeout(timer));
    }
    this.child = undefined;
  }
}
