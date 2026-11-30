---
inclusion: always
---
# Coding conventions
- TypeScript strict. No `any`. Prefer `interface` for object shapes and string unions for enums.
- Function components and hooks only. Components stay presentational. Logic goes in `src/engine` or `src/state`.
- Tailwind for layout. Shared look lives in `@layer components` in `src/index.css` (`btn-hw`, `crt`, `chassis`, `field`).
- Palette: charcoal `char-*`, amber `amber-dial`, phosphor green `phosphor`. Do not add new colours without reason.
- Every interactive element needs an accessible name and keyboard support. Respect `prefers-reduced-motion`.
- Tests sit next to the code as `*.test.ts(x)`. New engine logic needs a unit test. New user flows need an integration test.
- Run `npm run validate` before finishing a change.
