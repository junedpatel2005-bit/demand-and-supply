---
summary: Project-wide coding standards, architecture guidelines, and workflow rules for D:\demand and supply.
---

# Project Coding Standards & Rules

All tasks executed in this workspace must follow these standards and rules by default.

## 1. Core Engineering Principles
- **Clarity over cleverness:** Write straightforward, readable code that is easy to debug and maintain.
- **DRY & Modularity:** Never duplicate non-trivial logic. Extract shared, single-purpose helpers when patterns repeat.
- **Single Responsibility:** Keep modules, classes, and functions focused on one clear responsibility.
- **Minimal, Scoped Changes:** Implement what the task requires without speculative abstractions or unrelated edits.

## 2. Code Style & Structure
- **Functions & Nesting:** Keep functions small and cohesive. Prefer early returns/guard clauses over deep `if/else` nesting.
- **Naming:** Use descriptive, domain-accurate names for files, variables, functions, and types. Avoid cryptic abbreviations.
- **Constants & Config:** Avoid magic numbers and hardcoded environment-specific values. Centralize configuration and constants.
- **Cleanliness:** Leave no dead code, unused imports, commented-out blocks, or leftover debug logs.
- **Consistency:** Follow the primary language/framework's idiomatic conventions, formatter, and linter rules once the stack is chosen.

## 3. Types, Validation & Error Handling
- **Strict Typing:** Use strong/strict types and explicit interfaces/schemas wherever the language supports them. Avoid `any` or untyped escape hatches unless justified.
- **Boundary Validation:** Validate all external inputs (user input, API payloads, env vars, file data) at system boundaries.
- **Explicit Errors:** Never silently swallow exceptions or errors. Handle failures explicitly with clear, actionable messages and proper cleanup.

## 4. Security & Secrets Hygiene
- **Zero Hardcoded Secrets:** Never hardcode API keys, tokens, passwords, or private credentials in source files.
- **Environment Config:** Load secrets from environment variables and document required keys in `.env.example` (never commit `.env`).
- **Safe Data Handling:** Always use parameterized queries for databases, sanitize/escape untrusted content, and follow least-privilege defaults.

## 5. Testing & Verification
- **Test Coverage:** Write unit/integration tests for new business logic, edge cases, and bug fixes.
- **Verify Before Finishing:** After making changes, run the relevant linter, type-checker, build, and test suite. Do not mark a task complete with unverified code or failing checks.
- **Honest Reporting:** Report only directly observed test/build results and file changes.

## 6. Documentation & Comments
- **Comment the "Why":** Write comments to explain non-obvious invariants, trade-offs, or business rules—not to restate what the code already says.
- **Docstrings & README:** Add concise docstrings to public APIs/modules and keep setup/usage documentation in sync with code changes.
- **Preserve Existing Docs:** Do not delete unrelated comments or documentation during edits.

## 7. Agent Workflow Rules
- **Inspect Before Editing:** Read relevant files and understand existing structure/conventions before proposing or writing code.
- **Confirm Major Decisions:** Before introducing major dependencies, changing architecture, or running destructive operations, confirm with the user if intent is ambiguous.
- **Keep Rules Updated:** Once the project's tech stack, directory structure, and build/test commands are established, update this file with stack-specific conventions.

## 8. Stack-Specific Conventions (Established)
- **Tech Stack:** Vite + React 18 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Three.js for WebGL 3D rendering, Lucide React for icons, Vitest + Testing Library for tests, ESLint (`strictTypeChecked`) for linting.
- **Directory Structure:**
  - `src/types/` — Domain interfaces and persisted state contracts.
  - `src/data/` — Roadmap phases, milestones, and static domain datasets.
  - `src/utils/` — Pure helpers, metrics, and boundary-validated `localStorage` persistence.
  - `src/engine/` — Pure Three.js 3D scene, curve math, mesh builders, markers, and camera rig (kept decoupled from React UI).
  - `src/hooks/` — React state & side-effect coordination hooks.
  - `src/components/` — Presentational and interactive HUD/inspector components and error boundaries.
- **Verification Commands:** Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before finishing any code change.

