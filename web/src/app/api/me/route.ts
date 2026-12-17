import { NextResponse } from "next/server";
import { PORTFOLIO_CONTENT } from "@/data/content";
import { telemetryStore } from "@/lib/telemetryStore";

export async function GET() {
  const start = performance.now();
  const { profile, openSource, hackathons, skills, certifications, caseFiles } =
    PORTFOLIO_CONTENT;

  const payload = {
    name: profile.name,
    location: profile.location,
    education: profile.education,
    pitch: profile.pitch,
    email: profile.email,
    links: profile.links,
    headline_metrics: profile.headlineMetrics,
    projects: Object.values(caseFiles).map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      period: p.period ?? null,
      stack: p.stack,
      result: p.result,
      live_url: p.liveUrl,
      repo_url: p.repoUrl,
    })),
    open_source: openSource,
    hackathons,
    skills,
    certifications,
  };

  telemetryStore.recordRequest(performance.now() - start);
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
