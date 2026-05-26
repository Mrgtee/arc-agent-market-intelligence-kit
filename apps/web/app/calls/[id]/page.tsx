import { notFound } from "next/navigation";
import { ARC_TESTNET_CHAIN_ID, ARC_TESTNET_USDC_ADDRESS } from "@arc-agent-kit/arc-unlock";
import { sampleCalls } from "@arc-agent-kit/agent-core/mock-data";
import { CallCard, LockedAnalysisCard } from "@arc-agent-kit/ui";

export default async function CallDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const call = sampleCalls.find((item) => item.id === id);
  if (!call) notFound();
  return <main className="shell">
    <CallCard call={call} />
    <div style={{ marginTop: 16 }}><LockedAnalysisCard call={call} amountUsdc="0.05" config={{ chainId: ARC_TESTNET_CHAIN_ID, usdcAddress: ARC_TESTNET_USDC_ADDRESS, receiverAddress: process.env.NEXT_PUBLIC_UNLOCK_RECEIVER_ADDRESS || "0x0000000000000000000000000000000000000000", mockMode: true }} /></div>
  </main>;
}
