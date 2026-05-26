# Arc Agent Market Intelligence Kit

A starter kit for building AI agents on Arc that produce evidence-backed calls, gate reasoning with USDC unlocks, and track outcomes.

## What This Starter Kit Is

Arc Agent Market Intelligence Kit is a small, reusable open-source starter for builders who want to create agent products that scan markets or datasets, build evidence packets, produce structured calls, lock premium reasoning, and use Arc USDC as the unlock/payment rail.

It is extracted from patterns used in Precall, but it is not a full copy of Precall. It uses mock data by default and avoids production-specific business logic, private keys, and database dependencies.

## Why Arc Builders Might Use It

Arc is useful for agent products because USDC is the native gas token and the app can keep payment/accountability flows USDC-first. This kit demonstrates how to turn agent output into a product surface: evidence, quality gates, selected outcomes, unlocks, and outcome history.

## What Primitives Are Exposed?

- Arc USDC unlock primitive for paid AI reports and locked reasoning.
- Agent call schema for evidence-backed predictions and selected outcomes.
- Evidence packet builder with hashing and citation validation.
- Quality gate engine for liquidity, spread, edge, confidence, price band, expiry, duplicate, and outcome mapping checks.
- Selected-outcome scoring for YES/NO, sports moneyline, spreads, over/under, goal ranges, and multi-outcome markets.
- Mock Railway-compatible worker template.
- Optional Circle Gateway/x402 hook placeholders for paid evidence.
- Reusable React UI components for cards, badges, evidence, empty states, and unlocks.
- Minimal Solidity `AgentCallRegistry` showing call registration and unlock events.

## How This Differs From circlefin/arc-* Repos

Circle and Arc reference repos show payment, commerce, chain, and wallet primitives. This starter kit adds a higher-level autonomous agent intelligence layer on top of those primitives. It shows how to combine Arc USDC unlocks, evidence-backed agent calls, quality gates, selected-outcome prediction logic, worker automation, and optional Circle/x402 evidence flows into reusable agent products.

## Architecture

```text
Mock market/data source -> evidence packet -> placeholder AI council -> quality gates
       |                         |                    |
       |                         |                    +-> AgentCall / SportsPrediction
       |                         |
       +-> optional Circle/x402 hook (mock/local by default)

Next.js app -> reusable UI -> Arc USDC unlock primitive -> optional AgentCallRegistry
Railway worker -> scan/sports/expire commands -> local mock store
```

## Folder Structure

```text
/apps/web                 Minimal Next.js demo app
/apps/worker              Railway-compatible mock worker
/packages/agent-core      Types, selected-outcome scoring, labels, expiry helpers
/packages/evidence        Evidence items, packets, hashing, citation validation, x402 hook placeholder
/packages/quality-gates   Reusable quality gate engine
/packages/arc-unlock      Arc USDC unlock intent and mock unlock state
/packages/ui              Reusable React components
/contracts                Minimal Solidity registry + Foundry test
/docs                     Architecture and adaptation docs
```

## Quickstart

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run build
```

Run the web demo:

```bash
npm run dev
```

Run the mock worker:

```bash
npm run worker:health
npm run worker:scan
npm run worker:sports
npm run worker:expire
```

Run contract tests if Foundry is installed:

```bash
npm run contracts:test
```

## Environment Variables

Copy `.env.example` and keep private values out of Git:

```bash
NEXT_PUBLIC_ARC_CHAIN_ID=5042002
NEXT_PUBLIC_UNLOCK_RECEIVER_ADDRESS=0x...
NEXT_PUBLIC_REGISTRY_ADDRESS=0x...
DATABASE_URL=
ARC_TESTNET_RPC_URL=https://rpc.testnet.arc.network
AGENT_PRIVATE_KEY=
ENABLE_X402=false
CIRCLE_AGENT_PRIVATE_KEY=
MOCK_MODE=true
```

Never commit private keys. Never put private keys in `NEXT_PUBLIC_*` variables.

## Running The Web App

The demo app lives in `apps/web` and renders sample calls from `packages/agent-core/mock-data`. It demonstrates a dashboard, call detail page, sports page, locked/unlocked analysis, mock unlock state, evidence display, and reusable cards.

## Running The Worker

The worker is intentionally small and mock-first. It discovers sample markets, builds evidence packets, runs placeholder analysis, applies quality gates, stores calls in `.mock-store`, and expires old calls.

## Running Tests

- `npm test`: unit tests for evidence validation, quality gates, selected outcomes, unlock state, expiry helpers, and worker command coverage.
- `npm run typecheck`: TypeScript validation across packages/apps.
- `npm run lint`: ESLint across the workspace.
- `npm run build`: package type builds and Next production build.
- `npm run contracts:test`: Foundry test for the registry contract.

## Adapting The Kit For Your Own Agent

1. Replace mock market discovery in `apps/worker` with your data source.
2. Build evidence packets with `@arc-agent-kit/evidence`.
3. Validate that model outputs cite only supplied evidence IDs.
4. Score selected outcomes with `@arc-agent-kit/agent-core`.
5. Apply `@arc-agent-kit/quality-gates` before publishing.
6. Use `@arc-agent-kit/arc-unlock` and `@arc-agent-kit/ui` to lock premium reasoning.
7. Optionally adapt `contracts/src/AgentCallRegistry.sol` for onchain registration and unlock events.

## Arc Usage

The kit targets Arc Testnet (`5042002`). Arc USDC is used as the unlock/payment rail. The Solidity contract shows how to register a call hash/evidence hash and emit unlock events after an ERC-20 USDC transfer.

## Circle/x402 Optional Hook

`packages/evidence/src/x402-hook.ts` shows where Circle Gateway/x402 support checks and paid evidence requests can plug in. In this starter kit it is explicitly mock/local by default and does not fake successful paid evidence. Real integrations should check provider support, enforce allowlists and budgets, record action metadata, and fall back to free evidence when configured.

## Security Notes

- Keep private keys in server/worker environments only.
- Do not commit `.env` files.
- Do not place secrets in `NEXT_PUBLIC_*` variables.
- Do not claim paid evidence succeeded unless a real provider payment succeeded.
- Use 6 decimals for ERC-20 USDC amounts.
- Treat the included contract as a minimal teaching primitive, not audited production infrastructure.

## Limitations

- Mock data by default.
- No production database adapter included.
- No real model provider wired in.
- No real Circle/x402 payment executed by default.
- Contract is minimal and unaudited.
- Outcome resolution is represented by types/helpers, not a complete oracle system.

## License

MIT
