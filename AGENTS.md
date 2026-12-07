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

<!-- AGENT-MEMORY:BEGIN -->
- Public form writes go through createServerFn with zod validation and the admin client loaded inside the handler; tables stay RLS-locked to service_role — keeps anon visitors from reading data.
- Quote resume tokens are stored only as SHA-256 hashes, single-use and expiring; pure rules live in src/lib/quote-draft.ts with tests in src/test — keeps logic testable without a server.
- Events log (quote_events) never stores names, emails, tokens or content — privacy.
- UI strings go through src/lib/i18n.tsx dictionaries — add locales there.
- Security journal access goes through server-side role checks and masked allowlist DTOs; database RPCs are service-role-only so visitors cannot bypass audit, export expiry or rate limits.
- Alert groups retain individual occurrences and status histories; version-checked updates prevent concurrent overwrites and retries target failures only.
- Retention removes expired journal data daily; every read and stored export also enforces expiry immediately, and local downloaded copies cannot be remotely revoked.
- Escalation levels use ordered elapsed delays and role-validated administrator recipients; notifications are deduplicated per recipient, alert and level to keep hourly retries safe.
- Professional access uses verified owner profiles and assigned interventions; client quote actions require participant ownership and version checks, and initial admin activation requires a pre-authorized identity plus an atomic one-time claim.
<!-- AGENT-MEMORY:END -->

- Diagnostic history and verification are intervention-scoped and query-cache invalidated after writes, so previous analyses remain available without resending images to AI.
- Post-login destinations use a fixed client/professional allowlist, so browser storage cannot redirect users to arbitrary sites or confer roles.
- Request dashboard indicators and CSV exports use the same filtered rows, so downloaded totals match the visible activity.
- Shared public information pages use dictionary keys and one unframed layout, so French and English content stay aligned.
- Professional activity summaries use only the verified repairer's assigned request DTOs and assignment dates, so exports cannot expose other workshops' activity.
- tsconfig keeps `strict` but disables noUncheckedIndexedAccess, noPropertyAccessFromIndexSignature and exactOptionalPropertyTypes — imported owner code is written without them; real type errors are still caught.
