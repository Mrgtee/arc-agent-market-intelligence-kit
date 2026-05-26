import Link from "next/link";

const docs = [
  ["Architecture", "/docs/ARCHITECTURE.md"],
  ["Arc OSS", "/docs/ARC_OSS.md"],
  ["USDC Unlock Flow", "/docs/USDC_UNLOCK_FLOW.md"],
  ["Quality Gates", "/docs/QUALITY_GATES.md"],
  ["Selected Outcome Markets", "/docs/SELECTED_OUTCOME_MARKETS.md"],
  ["Circle x402 Hook", "/docs/CIRCLE_X402_HOOK.md"],
  ["Deployment", "/docs/DEPLOYMENT.md"]
];

export default function DocsPage() {
  return <main className="shell"><h1>How it works</h1><p className="muted">Docs live in the repository. Start with README.md, then adapt the primitives for your own agent.</p><div className="grid">{docs.map(([title, href]) => <article className="card" key={title}><h2>{title}</h2><p className="muted">See <code>{href}</code></p><Link href="/">Back to dashboard</Link></article>)}</div></main>;
}
