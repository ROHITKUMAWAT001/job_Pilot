import { SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

const loggerProvider =
  token && host
    ? new LoggerProvider({
        resource: resourceFromAttributes({ "service.name": "job-pilot" }),
        processors: [
          new BatchLogRecordProcessor({
            exporter: new OTLPLogExporter({
              url: new URL("/i/v1/logs", host).toString(),
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              timeoutMillis: 2000,
            }),
            exportTimeoutMillis: 2000,
          }),
        ],
      })
    : undefined;

export const posthogLogLogger = loggerProvider?.getLogger("job-pilot.posthog");

export async function flushPostHogLogs(): Promise<void> {
  await loggerProvider?.forceFlush().catch(() => {});
}

export async function shutdownPostHogLogs(): Promise<void> {
  await loggerProvider?.shutdown().catch(() => {});
}

export { SeverityNumber };
