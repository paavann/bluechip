<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep all BlueChip landing copy and integration settings centralized in `src/content.ts` so campaign updates do not require layout edits.
- Keep uploaded brand and guide image URLs in the centralized content module and serve images through asset pointers; derive the local favicon from the supplied brand artwork for consistent branding.
- Keep CareerOS move descriptions and action plans in the centralized content module; its section is an interactive showcase, not a connected member workspace, so it must not invent personal progress or saved actions.
