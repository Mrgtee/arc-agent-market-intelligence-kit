import { sampleSportsPredictions } from "@arc-agent-kit/agent-core/mock-data";
import { EmptyState, SportsPredictionCard } from "@arc-agent-kit/ui";

export default function SportsPage() {
  return <main className="shell">
    <section className="hero">
      <div><p className="kicker">Selected-outcome primitive</p><h1>Sports prediction cards for moneylines, spreads, and totals.</h1></div>
      <div className="panel"><p className="muted">Use this page as a template for any selected-outcome market, not only sports.</p></div>
    </section>
    <section className="grid">
      {sampleSportsPredictions.length ? sampleSportsPredictions.map((prediction) => <SportsPredictionCard prediction={prediction} key={prediction.id} />) : <EmptyState title="No sports predictions" />}
    </section>
  </main>;
}
