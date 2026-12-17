<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Frontend-only prototype: no backend, real auth or real APIs; login is simulated via a localStorage flag checked in `src/routes/_app.tsx`. Why: user asked for a demo-only college project.
- FIR state lives in `src/lib/fir-store.tsx` (React context persisted to localStorage) with fictional seed data in `src/lib/fir-data.ts`. Why: no database by design.
- Both FIR entry paths use the same wizard; complaint assessment creates or reuses a linked draft through the store before navigation. Why: keep authorization and duplicate prevention consistent.
- Wait for local-state hydration before mounting resumable forms. Why: initial sample state must not replace a saved form on reload.
- Statement capture and safe labelled-fact extraction are shared modules; originals, translations and reviewed statements remain separate. Why: prevent repeated entry and unsupported inferred facts.
- AI Assistance uses canned replies in `src/routes/_app/assistant.tsx`, no model calls. Why: frontend prototype only.
- Design: navy primary, saffron accent tokens in `src/styles.css`; Merriweather headings, IBM Plex Sans body.
