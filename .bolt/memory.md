# Project memory

## Product intent & audience

- Police FIR Management System — application for managing First Information Reports (FIRs) for police operations.
- Includes a step-by-step FIR wizard, drafts, saved FIRs, an assistant, complaint pages, dashboard, and settings.

## Brand personality & voice

- Official/governmental tone; utility-oriented and task-focused rather than marketing-driven.
- Preserve existing copy and UX — user has emphasized not changing current behavior.

## Visual design & UX direction

- Theme: navy blue, white, and saffron — do not alter.
- Layout includes a sidebar navigation; keep existing sidebar structure.
- Preserve current UI, components, and all existing functionality; no redesign, rebuild, or restyling.
- Pages identified: dashboard, FIR wizard, drafts, saved FIRs, assistant, settings, complaint.

## Decisions, constraints & rationale

- Framework: Vite + React.
- Package manager: Bun (project ships `bun.lock`). npm fails to resolve this project's dependency tree; use Bun for installs and dev server.
- ~521 dependencies installed via Bun.
- Constraint: fix only setup/preview issues; do not modify source code or UI.
- Verified full project compiles/builds cleanly after install.

## Open questions & assumptions

- Assumes dev server runs in the preview panel automatically; user will report if preview is still blank/erroring.
- No explicit `.bolt/prompt` global instructions present; memory seeded from this turn only.