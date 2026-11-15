// Protocol test double only. Never used by the application or presented as a real run.
import { createInterface } from "node:readline";

const lines = createInterface({ input: process.stdin });
lines.on("line", (line) => {
  const message = JSON.parse(line);
  if (!message.id || process.argv.includes("--silent")) return;
  if (!["initialize", "account/read"].includes(message.method)) {
    process.stdout.write(
      JSON.stringify({
        id: message.id,
        error: {
          code: -32601,
          message: "Unexpected method in connection-only test",
        },
      }) + "\n",
    );
    return;
  }
  const result =
    message.method === "initialize"
      ? { userAgent: "test-double" }
      : { account: { type: "chatgpt", email: "must-not-appear@example.test" } };
  const response = JSON.stringify({ id: message.id, result }) + "\n";
  // Exercise JSONL framing when stdout chunks don't match message boundaries.
  process.stdout.write(response.slice(0, 6));
  setTimeout(() => process.stdout.write(response.slice(6)), 5);
});
