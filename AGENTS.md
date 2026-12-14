# Repository Guidelines

## Project Structure & Module Organization
The TypeScript source lives in `src/`. Domain schemas sit in `src/models`, shared enumerations in `src/constants`, and reusable validators in `src/validation`. `src/index.ts` re-exports the public surface—add new exports here so downstream projects stay in sync. The compiled output (ESM and declarations) is generated in `dist/`; never edit files there directly because they are overwritten on build.

## Build, Test, and Development Commands
Run `npm install` to restore dependencies. `npm run build` executes the TypeScript compiler (`tsc`) and must succeed before pushing. `npm run watch` runs `tsc --watch` for rapid feedback while editing schemas or validators. `npm test` runs the Vitest suite once. After building, consumer apps can update with `npm update random-reminders-shared` to pick up your published changes.

## Coding Style & Naming Conventions
Use TypeScript with the strict options enforced in `tsconfig.json`. Follow four-space indentation and trailing commas only when needed. Export symbols via named exports; re-export them in `src/index.ts` for a stable API. Constants are uppercase snake case (`REMINDER_COLORS`), types and schemas use PascalCase (`ReminderTypeSchema`), and factory helpers are camelCase (`buildReminderSchema`). Keep runtime validation in Zod and prefer extending existing schemas over duplicating logic.

## Testing Guidelines
Run `npm test` (Vitest) before pushing. Tests live under `src/__tests__` and are excluded from the `tsc` build, so they never land in `dist/`. Scheduling helpers operate on "user-local" dates (UTC timestamp shifted by the user's `utcOffset`) and must only use UTC getters/setters (`getUtcDayKey`, `getUtcWeekdayKey`, `getUTCHours`, `setUTCDate`, ...); their tests run under several `process.env.TZ` values to catch accidental local-time usage. Treat the Zod schemas as the first line of defense: whenever you add fields, update both the TypeScript types and the associated schema refinements, and ensure `npm run build` stays green.

## Commit & Pull Request Guidelines
Commits in this repository are short, lower-case imperatives (`add basic validation`). Keep messages under 50 characters and group related changes together. Pull requests should describe the change set, list any new exports or breaking API adjustments, and link to the consuming issue. Include manual verification notes (e.g., "`npm run build` and schema parse with sample data") so reviewers can reproduce your checks quickly.
