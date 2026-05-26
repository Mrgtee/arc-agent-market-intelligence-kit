"use client";

import { useMemo, useState } from "react";
import type { AgentCall, SportsPrediction } from "@arc-agent-kit/agent-core";
import { bpsToPercent } from "@arc-agent-kit/agent-core";
import type { EvidenceItem } from "@arc-agent-kit/evidence";
import { checkMockUnlockStatus, createUnlockIntent, isAnalysisUnlocked, markMockUnlocked, type UnlockConfig } from "@arc-agent-kit/arc-unlock";

export function RiskBadge({ risk }: { risk: AgentCall["riskLevel"] }) {
  return <span className={`kit-badge risk-${risk}`}>Risk: {risk}</span>;
}

export function ConfidenceBadge({ confidenceBps }: { confidenceBps: number }) {
  return <span className="kit-badge">Confidence {bpsToPercent(confidenceBps)}</span>;
}

export function EdgeBadge({ edgeBps }: { edgeBps: number }) {
  const sign = edgeBps >= 0 ? "+" : "";
  return <span className="kit-badge">Edge {sign}{bpsToPercent(edgeBps)}</span>;
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <span className="kit-badge status">{label ?? status}</span>;
}

export function EvidenceList({ evidence }: { evidence: EvidenceItem[] }) {
  return <ul className="kit-evidence-list">{evidence.map((item) => <li key={item.id}><strong>{item.id}</strong> · {item.title}{item.paid ? " · paid" : ""}</li>)}</ul>;
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return <section className="kit-empty"><h2>{title}</h2>{body ? <p>{body}</p> : null}</section>;
}

export function UnlockButton({ callId, amountUsdc, walletAddress = "0xLocalWallet", config, onUnlocked }: { callId: string; amountUsdc: string; walletAddress?: string; config: UnlockConfig; onUnlocked?: () => void }) {
  const [status, setStatus] = useState(checkMockUnlockStatus(callId, walletAddress));
  const intent = useMemo(() => createUnlockIntent({ callId, amountUsdc, config }), [amountUsdc, callId, config]);

  function unlock() {
    if (config.mockMode) {
      setStatus(markMockUnlocked(callId, walletAddress));
      onUnlocked?.();
      return;
    }
    setStatus("pending");
    alert(`Wire your wallet flow here: transfer ${intent.amountUsdc} Arc USDC to ${intent.receiverAddress}`);
  }

  return <button className="kit-button" onClick={unlock} type="button">{isAnalysisUnlocked(status) ? "Unlocked" : `Unlock for ${amountUsdc} USDC`}</button>;
}

export function LockedAnalysisCard({ call, config, amountUsdc = "0.05" }: { call: AgentCall; config: UnlockConfig; amountUsdc?: string }) {
  const [unlocked, setUnlocked] = useState(false);
  return <article className="kit-card kit-analysis">
    <h2>Analysis</h2>
    {unlocked ? <p>{call.lockedReasoning}</p> : <p>{call.reasoningPreview}</p>}
    {unlocked && call.evidence ? <EvidenceList evidence={call.evidence} /> : null}
    {!unlocked ? <UnlockButton callId={call.id} amountUsdc={amountUsdc} config={config} onUnlocked={() => setUnlocked(true)} /> : null}
  </article>;
}

export function CallCard({ call }: { call: AgentCall }) {
  return <article className="kit-card">
    <div className="kit-card-top"><StatusBadge status={call.status} label={call.label} /><RiskBadge risk={call.riskLevel} /></div>
    <h2>{call.marketTitle}</h2>
    <p><strong>AI call:</strong> {call.selectedOption}</p>
    <p>Market {bpsToPercent(call.marketPriceBps)} · AI {bpsToPercent(call.agentProbabilityBps)}</p>
    <div className="kit-row"><EdgeBadge edgeBps={call.edgeBps} /><ConfidenceBadge confidenceBps={call.confidenceBps} /></div>
  </article>;
}

export function SportsPredictionCard({ prediction }: { prediction: SportsPrediction }) {
  return <article className="kit-card">
    <div className="kit-card-top"><StatusBadge status={prediction.status} label={prediction.label} /><RiskBadge risk={prediction.riskLevel} /></div>
    <p className="kit-kicker">{prediction.sport} · {prediction.marketKind}</p>
    <h2>{prediction.marketTitle}</h2>
    <p><strong>Selected outcome:</strong> {prediction.selectedOption}</p>
    <p>Market {bpsToPercent(prediction.marketPriceBps)} · AI {bpsToPercent(prediction.agentProbabilityBps)}</p>
  </article>;
}
