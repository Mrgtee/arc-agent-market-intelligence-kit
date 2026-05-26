# USDC Unlock Flow

The unlock primitive creates an Arc USDC payment intent, tracks locked/unlocked UI state, and supports mock unlocks for local development. In production, wire the intent to wagmi/viem, transfer ERC-20 USDC to the receiver, verify the tx/event server-side, then reveal locked reasoning.
