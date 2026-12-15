import { describeError } from "./error-capture";

export function reportRuntimeError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  console.error("Client error boundary caught:", {
    route: window.location.pathname,
    ...context,
    error: describeError(error),
  });
}
