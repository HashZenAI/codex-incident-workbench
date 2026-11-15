export type RuntimePhase =
  "disconnected" | "connecting" | "connected" | "error";
export type RuntimeEvent = {
  id: number;
  at: string;
  title: string;
  detail: string;
  kind: "info" | "success" | "error";
};
export type RuntimeSnapshot = {
  phase: RuntimePhase;
  auth: "chatgpt" | "apiKey" | "other" | "none" | "unknown";
  events: RuntimeEvent[];
};
