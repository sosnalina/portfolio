# Personetics UI library — repo copy — DONE 2ec599b

The Personetics UI component library (tokens, components, READMEs, previews, assets) lives in the repo as an unchanged copy of the approved library. The library is the source of truth for how every Personetics component looks, behaves and is used (Hadar, 4 Dec 2026). Figma is no longer used for it.

## Sources
| Element | Source |
|---|---|
| Library files (111) | Artifact "Personetics UI", https://claude.ai/artifact/Nm6irjPsi2PPe7pEvTGcDN, version `1796365059-6d96`, folder `project/` plus its 9 uploaded assets |
| Handoff copy | `~/Developer/personetics-ui-handoff/personetics-ui/` (outside the repo), with `MANIFEST.sha256` beside it |
| Preview host | Build new, specified below |

## Unresolved — do not build
- (none)

## Where it lives
`case-studies/personetics/ui-library/` — the whole library, same folder layout as the handoff copy.

Rules:
- **Verbatim.** Files in `ui-library/` are never edited by hand. They change only by a new copy from the library artifact, checked against a new manifest. They are exempt from the CLAUDE.md token rules (raw hex, px and font names inside them are correct), like the Bill Pay mock exemption.
- **Isolated.** The library's tokens and classes are global (`:root`, `.text-*`) and would collide with the article's `css/tokens.css`. So nothing from `ui-library/` is ever linked from an article page, article CSS or `_includes/`. It is loaded only inside its own documents (iframes), the same way `cockpit-widget.html` is for Bill Pay.
- **Three consumers, later:** the V1 intro (teasers, inbox, insights), the Anatomy section and Dana's story (section 06) each load screens from this one library into their own frame. Not part of this stage.

## Preview host (build new)
`case-studies/personetics/ui-library-preview.html` — a dev page that renders any component's library preview, so the copy can be checked in the browser. Not linked from the site.

- `?c=<ComponentName>` (folder name under `ui-library/components/`): renders that component's `preview.html`.
- No parameter: a plain list of links, one per component folder that has a `preview.html` (47), each linking to `?c=<name>`.
- Rendering: one `<iframe>` whose `srcdoc` is, in order: `<link>` to Figtree (`https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap`, the URL the previews use; the library README sets Figtree throughout, and 10 previews don't load it themselves), `<link>` to `ui-library/tokens.css`, `<link>` to `ui-library/components/bundle.css`, `<script>` loading `ui-library/components/bundle.js`, then the preview file's text. All paths absolute from the site root.
- Asset URLs: previews refer to images as `/_blob/<id>` (the artifact's asset store). Before injecting, replace each `/_blob/<id>` with `/case-studies/personetics/ui-library/assets/<group>/<name>`, looked up in `ui-library/design-system.json` → `assetGroups.<group>.files.<name>.blob`. The preview files themselves stay unchanged.
- Iframe height: the number in the preview's `@dsCard ... height=N` comment when present; otherwise the content's scroll height after load. Width 100%. No other styling; this is a dev page.
- Vanilla JS only, no libraries.

## Eleventy
Add passthrough copies for `case-studies/personetics/ui-library` and `case-studies/personetics/ui-library-preview.html` in `.eleventy.js`. Nothing else in the config changes.
