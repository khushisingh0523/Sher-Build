# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

### Sheru Shield AI (`artifacts/sheru-shield`)
- **Type**: Expo mobile app
- **Theme**: Bright orange/yellow/red, fun scam detector with Sheru the tiger mascot
- **Screens**:
  - Home (`app/(tabs)/index.tsx`) — 5 feature buttons
  - Scan (`app/scan.tsx`) — text paste & analysis
  - Voice (`app/voice.tsx`) — speech recognition + TTS
  - Website Check (`app/website.tsx`) — URL analysis
  - Game (`app/game.tsx`) — scam/safe quiz with score
  - Protection Mode (`app/protection.tsx`) — activation + call simulation + timed alerts
- **State**: React Context (`context/AppContext.tsx`) with AsyncStorage-free local state
- **Analysis**: Keyword-based risk scoring (scam/suspicious/safe)
- **Language**: Hindi + English bilingual UI

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
