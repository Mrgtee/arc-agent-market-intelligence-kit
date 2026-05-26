import Link from "next/link";
import { sampleCalls, sampleSportsPredictions } from "@arc-agent-kit/agent-core/mock-data";
import { CallCard, EmptyState, SportsPredictionCard } from "@arc-agent-kit/ui";

export default function DashboardPage() {
  return <main className="shell">
    <section className="hero">
      <div>
        <p className="kicker">Arc Agent Market Intelligence Kit</p>
        <h1>Evidence-backed agent calls with USDC unlocks.</h1>
      </div>
      <div className="panel">
        <p className="muted">A generic starter kit extracted from patterns used in Precall. It uses mock data by default and is ready to fork.</p>
        <Link className="button" href="/docs">Read docs</Link>
      </div>
    </section>
    <section className="grid">
      {sampleCalls.length ? sampleCalls.map((call) => <CallCard call={call} key={call.id} />) : <EmptyState title="No sample calls" />}
      {sampleSportsPredictions.slice(0, 1).map((prediction) => <SportsPredictionCard key={prediction.id} prediction={prediction} />)}
    </section>
  </main>;
}
