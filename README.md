# Demand & Supply — 3D Product & Engineering Roadmap

An interactive 3D roadmap web application visualizing the end-to-end engineering, marketplace mechanics, and launch phases of a **Demand & Supply** platform.

## Features

- **3D Winding Highway (`Three.js`)**: Multi-layered spline road with supply (emerald) and demand (amber) lane rails, animated bi-directional flow particles, phase gate arches, and interactive checkpoint beacons.
- **Smooth Camera Navigation**: Orbit, pan, zoom, and click any milestone in 3D, the sidebar, or the bottom timeline to fly the camera smoothly to that checkpoint. Supports keyboard navigation (`←` / `→` to step milestones, `Esc` to reset overview).
- **Interactive Milestone Inspector**: Inspect deliverables, acceptance metrics, owner teams, and clickable upstream dependencies. Update milestone statuses (`Planned`, `In Progress`, `Completed`) and check off deliverables with validated `localStorage` persistence.
- **Filtering & Search**: Filter milestones by phase, status, or keyword search across titles, teams, and deliverables.

## Tech Stack

- **UI:** React 18 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **3D Engine:** Three.js (`OrbitControls`, `CatmullRomCurve3`, instanced meshes, raycasting, 3D-to-2D projected DOM labels)
- **Build & Tooling:** Vite, ESLint (`typescript-eslint` strictTypeChecked), Vitest + Testing Library

## Getting Started

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` if you want to customize environment configuration.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
