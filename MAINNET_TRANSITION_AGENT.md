# 🚀 Mainnet Transition Agent (Env & Real Configuration)

This document tracks technical debt, required environment configurations, and integration steps needed before the AGORA-glass system can successfully transition from Mock/Simulation mode to a real live Mainnet environment.

## 📝 Pending Implementation Tasks

### 1. Privy Authentication Integration
**Status:** MOCKED / BYPASSED 
**Date Bypassed:** July 10, 2026

**Context:** 
During local testing, the Next.js/Vite frontend threw an error inside the `ErrorBoundary` because `PrivyProvider` crashed when given the default `'dummy-app-id'`. To allow local UI testing without requiring an actual Privy App ID, `@privy-io/react-auth` was temporarily aliased in `vite.config.ts` to a local mock file (`src/mocks/privy-mock.tsx`).

**Mainnet Requirements:**
- [ ] Remove the alias for `@privy-io/react-auth` in `frontend/vite.config.ts`.
- [ ] Delete `frontend/src/mocks/privy-mock.tsx`.
- [ ] Create a real application in the [Privy Dashboard](https://dashboard.privy.io).
- [ ] Set up the actual `VITE_PRIVY_APP_ID=your_real_app_id` in the `frontend/.env` file.
- [ ] Ensure that the deployed frontend environment (e.g., Vercel) has `VITE_PRIVY_APP_ID` properly configured in its environment variables.

### 2. Live API Keys & Secrets
**Status:** PENDING
**Mainnet Requirements:**
- [ ] Securely inject real Hyperliquid API keys.
- [ ] Provide real `CIRCLE_API_KEY` and `ENTITY_SECRET` for the Circle Gateway.
- [ ] Configure `AGENT_PRIVATE_KEY` with a securely funded wallet for Arc network gas fees and on-chain hashing.

## 🤖 Agent Execution Context
When the time comes for the mainnet transition, the agent responsible for deployment should read this file, undo the local bypasses, and verify that all production environment variables are securely injected before executing `/deploy-contracts` and `/run-agent --mode live`.
