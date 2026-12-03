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

- Reuse the shared creation controls for studio and composer selectors so control icons remain consistent.
- Dimension, style, and motion selector triggers reuse their selected option artwork so the closed control accurately reflects the current choice.
- Portable source exports localize hosted media into public/media in a clean staging copy, never in the app repository; this keeps downloads self-contained without changing Lovable asset storage or exporting secrets.
- Reuse AssetVisual and the hosted studio images for Work and Assets previews so voice/audio items have relevant imagery.
- Show only the verified current device in session settings; do not fabricate a device list when the auth service does not expose one.
- Shared selectors keep trigger icons separate from option artwork: models/resolutions use text, voices use hosted portraits, and languages use country-flag SVG components.

- Authentication showcase animates the hosted brand mark and tool panels on desktop only, with pause and reduced-motion support; keep the sign-in form independent.
- Showcase video playback follows the shared pause control, desktop visibility, document visibility, and reduced-motion preference; use a matching poster when inactive to avoid unnecessary downloads.
- Resolve creative placeholder imagery through the artwork catalog and voice portraits through VoiceAvatar, including stable fallbacks for custom voices, to keep previews consistent.
- Credit balance controls navigate to /plan; display subscription allowances separately from Creator Coins and never infer an unknown remaining subscription balance.
- Guide narration and voice input use browser speech capabilities with explicit unsupported/error states; attached files are reference-only until file analysis is integrated.
- Accessibility settings are browser-local and restored after hydration; account-service capabilities must remain unavailable rather than simulate security or deletion actions.
