# FORWARD 2027 — Quiet Momentum design system

## Design direction

A deliberate blend of **premium minimalist** structure, **calm editorial** surfaces and **selective expressive** color. The app should encourage purposeful progress without presenting a noisy gamified dashboard.

This is an appearance-only release. It does not change saved records, OAuth behavior, Supabase access, AI agent actions or routes. Signed-out guest data remains local; signed-in cloud behavior requires separate production acceptance.

## Styling architecture

1. `app.css` — existing structural rules.
2. `enhancements.css` — app modules, accessibility, personalization and cloud widgets.
3. **`design-system.css`** — semantic color tokens, type hierarchy, spacing rhythm, component refinements and responsive final overrides.

New component styles should use shared variables (background, text, muted, border, accent) and preserve existing `data-theme` and `data-accent` attributes. Avoid introducing standalone hardcoded bright colors and avoid CSS that changes element visibility/state in a way that could affect authentication.

## Typography

- Use a local **system font stack** (Inter when installed, system UI/SF/Segoe UI/Roboto otherwise). Never require a font download to render the interface.
- Heading hierarchy: page title ~27–36px depending on viewport; card/panel titles ~14–16px; body ~14px.
- Small metadata generally >=11–12px; avoid dense all-caps labels for important instructions.
- Keep line-height around 1.5–1.65 for secondary copy; headings use tighter optical tracking.

## Color and accessibility

| Semantic role | Dark mode | Light mode |
| --- | --- | --- |
| Canvas | `#0c121c` | `#f4f6f9` |
| Card | `#151e2b` | `#ffffff` |
| Text | `#f3f6fa` | `#1d2b3a` |
| Muted | `#b0bfcd` | `#536577` |
| Primary accent | `#a0debd` | `#126e5a` |

Main text contrast against its card is >14:1; secondary muted contrast >6:1, verified mathematically from tokens. **Important:** keep sidebar accents separately readable when light mode uses a permanently dark sidebar. Do not rely on color alone to convey status.

Existing accent options (sage, ocean, violet, sunset) should recolor the primary accent, not semantic error/success meanings. Respect `prefers-reduced-motion` and retain visible keyboard focus outlines.

## Spacing and responsive behavior

- Use a 4/8px-based rhythm; key card and grid spacing commonly 16–24px.
- Make buttons and interactive rows large enough to tap; avoid decorative UI that competes with critical actions.
- 1440px: sidebar and overview grid; 768px: single-column content; 390px: two metric columns; 320px: no horizontal overflow.
- Account controls must remain discoverable, and hero artwork must not obscure the primary action.

## QA and release

Visual smoke checks exercised overview/navigation for **13 app routes** at **320, 390, 768 and 1440 CSS pixels**, with no observed JavaScript errors or horizontal overflow in the local browser render. Dark and light overviews were inspected; these smoke tests do **not** verify OAuth, account sync, real mobile hardware or model inference. `npm run check`, `npm run build`, and CI must pass.

Each new CSS file must be referenced by `index.html`, copied by `scripts/build.mjs` and cached by `sw.js`. Bump the service-worker version and keep online updates network-first for fresh authentication code.

## Editorial alternative

`editorial.css` loads last and scopes its overrides to the editorial layout. Warm paper, ink, Georgia headings, indigo actions, compact rows and semantic labels replace the large overview hero. The device-local `forward2027-design-v1` preference does not alter account snapshots or erase the classic theme. Open `/?design=editorial` or `/?design=classic` to select a layout, or use Settings → Workspace design.

### Focused Editorial (subsequent iteration)

Four destinations: Today (actionable due tasks and scheduled habits), Planner (Tasks and Calendar), My Space (ideas, projects, watchlist, collections, notes), and More (remaining dedicated screens). Desktop and phone use the same architecture. `editorial.js` partitions the original forms and records into focused subviews without duplicating domain logic or mutating account data. No dashboard metric promos, repeated preview links, global Quick Add or duplicated top bar controls in Editorial. Use contextual Add buttons, compact lists, semantic labels, and pagination for long record sets. Settings separates appearance, account, profile and data/app. Classic keeps the previous full layout.

### Readability and dashboard hierarchy

The shared type scale uses 16px body and fields on mobile, 14px controls/supporting text and restrained 12px captions (compact calendar/chart axes may be smaller). Labels and content wrap on narrow widths rather than shrinking. Home has four metric shortcuts, one daily-challenge link, bounded previews of tasks, habits and up to three focus goals, plus the next reminder. Goal status and progress actions are managed on My Goals. Keep the Classic/Streamlined spacing difference without fracturing the typography or creating duplicate action surfaces.

## Blueprint (approved design C)
- Blueprint loads after the legacy visual layers and scopes its rules to `body[data-design='blueprint']`. It uses navy #142f62, blue #174ccb, white #ffffff, and canvas #f8fafe; Atlantic dark uses #08142a navigation, #0b1830 canvas, #122443 surfaces, #294364 borders and #83b9ff accents. Semantic alert colors remain distinct.
- Local DM Sans 400/700 (SIL OFL 1.1, license beside the fonts), 16px mobile body/fields and compact metric tiles. No new font network origin.
- A single navy greeting/progress header preserves New task and Roadmap; four blue-tinted metric shortcuts lead to existing routes. Daily Challenge and bounded action previews remain. The mobile bottom navigation and assistant, account, reminders and Quick Add remain usable.
- `forward2027-design-v2` defaults to Blueprint for the approved refresh. The old v1 design value is retained for compatibility. Classic and Streamlined links resolve to Blueprint; only light and Atlantic dark are selectable. Blueprint theme is device-local in `forward2027-blueprint-theme-v1` and defaults to light, leaving the synced profile theme/accents and the v1 record schema untouched.
- PWA keeps its canonical start URL and new icon PNGs/SVG. Cache v14 precaches the Blueprint CSS and font assets. Browser checks cover the full route set at 320, 390, 768, 1440 CSS px and test offline caching, both theme choices, long synthetic content, dialogs and mobile task persistence. The actual Android launcher controls publication and icon refresh timing.

- Shared outline SVG icons are rendered by the existing app runtime, not downloaded. User-authored text stays intact, as does stored legacy habit emoji metadata. Icon controls include accessible names; mood choices use descriptive labels and pressed states. Border and spacing rules use shared surface tokens and wrap long entries.
