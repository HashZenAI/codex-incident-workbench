import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CodexClient } from "./client.js";
import { Runtime } from "./runtime.js";

const fixture = fileURLToPath(
  new URL("./fixtures/fake-codex.mjs", import.meta.url),
);

test("connect initializes a framed JSONL connection without starting a model turn", async (t) => {
  let starts = 0;
  const runtime = new Runtime(() => {
    starts++;
    return new CodexClient(process.execPath, [fixture]);
  });
  t.after(() => runtime.disconnect());
  await Promise.all([runtime.connect(), runtime.connect()]);
  const state = runtime.snapshot();
  assert.equal(starts, 1);
  assert.equal(state.phase, "connected");
  assert.equal(state.auth, "chatgpt");
  assert.equal(state.events.length, 3);
  assert.ok(!JSON.stringify(state).includes("must-not-appear"));
  state.events.length = 0;
  assert.equal(runtime.snapshot().events.length, 3);
  runtime.disconnect();
  assert.equal(runtime.snapshot().phase, "disconnected");
});

test("missing executable becomes a visible failure without leaking command paths", async () => {
  const runtime = new Runtime(
    () => new CodexClient("/missing/private-path/codex"),
  );
  await runtime.connect();
  assert.equal(runtime.snapshot().phase, "error");
  assert.ok(!JSON.stringify(runtime.snapshot()).includes("private-path"));
  runtime.disconnect();
});

test("a stalled handshake times out and closes the child", async () => {
  const runtime = new Runtime(
    () => new CodexClient(process.execPath, [fixture, "--silent"], 100),
  );
  await runtime.connect();
  assert.equal(runtime.snapshot().phase, "error");
  assert.match(runtime.snapshot().events.at(-1)!.detail, /timed out/);
  runtime.disconnect();
});

test("disconnect during initialization cannot restore a stale connected state", async () => {
  const runtime = new Runtime(
    () => new CodexClient(process.execPath, [fixture, "--silent"]),
  );
  const connecting = runtime.connect();
  runtime.disconnect();
  await connecting;
  assert.equal(runtime.snapshot().phase, "disconnected");
  assert.equal(runtime.snapshot().auth, "unknown");
});
