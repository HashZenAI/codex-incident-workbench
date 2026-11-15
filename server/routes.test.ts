import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./app.js";

test("health reports actual backend availability with execution disabled", async (t) => {
  const app = createApp();
  t.after(() => app.close());
  const response = await app.inject({
    url: "/api/health",
    headers: { host: "127.0.0.1:4310" },
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().executionEnabled, false);
});

test("foreign origins, cross-site requests and unexpected hosts are rejected", async (t) => {
  const app = createApp();
  t.after(() => app.close());
  for (const headers of [
    { host: "127.0.0.1:4310", origin: "https://untrusted.example" },
    { host: "127.0.0.1:4310", "sec-fetch-site": "cross-site" },
    { host: "untrusted.example:4310" },
  ]) {
    const response = await app.inject({
      method: "POST",
      url: "/api/runtime/connect",
      headers,
    });
    assert.equal(response.statusCode, 403);
  }
  const response = await app.inject({
    url: "/api/runtime",
    headers: { host: "localhost:4310", origin: "http://localhost:3000" },
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().phase, "disconnected");
});

test("browser input cannot select commands or model execution", async (t) => {
  const app = createApp();
  t.after(() => app.close());
  const response = await app.inject({
    method: "POST",
    url: "/api/turn/start",
    headers: { host: "127.0.0.1:4310" },
    payload: { command: "arbitrary" },
  });
  assert.equal(response.statusCode, 404);
});
