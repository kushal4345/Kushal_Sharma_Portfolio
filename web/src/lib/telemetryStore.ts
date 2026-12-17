export interface TelemetrySnapshot {
  startedAt: string;
  uptimeSeconds: number;
  totalRequests: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  sampleMetrics: {
    lastDeploy: string;
    buildSizeGzippedKb: number;
    lighthouseReadable: {
      performance: number;
      accessibility: number;
      bestPractices: number;
      seo: number;
    };
  };
}

class TelemetryStore {
  private readonly startedAtMs = Date.now();
  private totalRequests = 1;
  private readonly latenciesMs: number[] = [18, 22, 24, 29, 31, 35, 42, 48];

  public recordRequest(latencyMs: number) {
    this.totalRequests += 1;
    this.latenciesMs.push(Math.max(1, Math.round(latencyMs)));
    if (this.latenciesMs.length > 500) {
      this.latenciesMs.shift();
    }
  }

  private percentile(sorted: number[], p: number): number {
    if (sorted.length === 0) return 0;
    const idx = Math.min(
      sorted.length - 1,
      Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)
    );
    return sorted[idx];
  }

  public snapshot(): TelemetrySnapshot {
    const sorted = [...this.latenciesMs].sort((a, b) => a - b);
    return {
      startedAt: new Date(this.startedAtMs).toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.startedAtMs) / 1000),
      totalRequests: this.totalRequests,
      p50LatencyMs: this.percentile(sorted, 50),
      p95LatencyMs: this.percentile(sorted, 95),
      sampleMetrics: {
        lastDeploy: "2026-12-18T00:00:00Z (sample)",
        buildSizeGzippedKb: 98,
        lighthouseReadable: {
          performance: 99,
          accessibility: 100,
          bestPractices: 100,
          seo: 100,
        },
      },
    };
  }
}

const globalForTelemetry = globalThis as unknown as {
  __kushalTelemetry?: TelemetryStore;
};

export const telemetryStore =
  globalForTelemetry.__kushalTelemetry ?? new TelemetryStore();

if (!globalForTelemetry.__kushalTelemetry) {
  globalForTelemetry.__kushalTelemetry = telemetryStore;
}
