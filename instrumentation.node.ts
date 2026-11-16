import { shutdownPostHogLogs } from "@/lib/posthog-logs";

process.once("beforeExit", () => {
  void shutdownPostHogLogs();
});
