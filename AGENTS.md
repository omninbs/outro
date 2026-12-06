# outro — house rules

An outro-page generator: fill in a few fields and get a page that is ready to screenshot. This is the only rulebook for AI; change it in the same commit as the rule, command, directory, or environment fact it covers.

## How to work

- State the plan in Chinese before starting; report only conclusions, changed files, and validation.
- Never edit `README.md` — it is the author's file, not the AI's.
- Batch parallel tool calls; save tokens: skip reconciliation tests, probes, and online checks, and merge commands where possible; keep each command under 10s.
- Run the gate; commit only when asked — one commit per finished task, never per file or per step. When a tradeoff is unclear, ask first — do not re-argue a rejected direction.

## Commits

| Rule | Value |
|---|---|
| Shape | one commit per finished task, never per file or per step; a single line `<type>: <description>` |
| Style | English, ≤50 chars, no punctuation |
| Types | `feat` / `fix` / `docs` / `style` / `refactor` / `test` / `chore` |
| Push | only when explicitly asked (prefix `GIT_SSH_COMMAND="ssh -F /dev/null"`); never verify online afterwards |
| Excluded | `dist/` is not committed; throwaway tools live in `.git/` |

## Validation

No lint. The gate is one line:

```bash
npm run typecheck && npm test && npm run build
```

| Topic | Rule |
|---|---|
| Unit tests | touch only **pure functions** (`tests/`): data movement, archive migration, content filtering, canvas geometry. UI and styling are not tested — check them by eye; no assertion beats looking |
| Dev server | http://localhost:5173; a background one is often already running, so do not start another. Transforms are cached per second: after editing a file `touch` it and `curl` for a signature string (compare module by module). Restart it first if a style change is invisible |
| Probes | only when the code cannot settle the question; scripts live in `.git/`; measure in one pass and close Firefox when done; create the profile first, use a single BiDi session, and switch `PROBE_PORT` if the port is taken; measure real geometry with headless BiDi |
| Chromium probe | same-origin and easier to write: let the probe page write its result into `<pre>` and pull the DOM back with `chromium --headless --no-sandbox --user-data-dir=$PWD/.git/probe-profile --virtual-time-budget=15000 --dump-dom <url>`; without `--user-data-dir` it cannot write the default profile directory and will not start at all |
| Processes | cannot kill someone else's dev server — ask the user to restart it; if you started one, `job_kill` it before replacing it; kill with `pkill -x` or a saved PID; install deps with `npm ci --cache /tmp/npm-cache` |

## Code conventions

**Componentization and consistency**

A page is readable only as a composition of a small vocabulary: every surface, control, and action row is one word with one meaning, and a reader who has learned that word in one place must be able to predict it in every other. Componentization is how that vocabulary stays honest — each word exists once, in the layer that owns it, and the component is the only place that answers what a thing looks like and how it behaves; a call site decides where the word appears and what it does, never how it is painted. A prop or a class that reshapes the box from the outside splits the word into dialects, and every later change then has to be made once per dialect — which is the whole cost componentization was meant to remove.

Consistency is not sameness, it is that a visible difference always carries a difference in meaning. When a place needs another arrangement, weight, or behavior, the honest answer is another word — a component of its own in its own layer — not a switch that makes one word say two things; and a breakpoint may rearrange a page, since that is a different context for the same word, but it must never redefine the word itself.

**Layout**

- One-dimensional layout is always flex + `gap-*` (rows, columns, nesting, proportional two-column splits); `min-w-0` on every column; `items-start` only in the row direction; conditional rendering takes its spacing from the parent's `gap`, not `space-y-*`; a bare child in a column that should be content-width gets `self-start`.
- `grid` only for genuinely two-dimensional layout (currently just the metadata table), with the column template written explicitly; a `<label>` wraps exactly one control, and a group of options uses `<div role="group" aria-label>`.
- Use icon components for UI symbols (`ui/icons.tsx` wraps `lucide-preact`), never font characters; draw separators and underlines with elements; install dependencies on demand, and do not copy a trimmed-down version.

**Where a component lives**

| Layer | What it holds |
|---|---|
| `components/ui/` | primitives: stateless, no domain knowledge, one visual element or control |
| `components/widgets/` | composites: `ui` pieces wired together, with interaction or internal state, still reusable elsewhere |
| `pages/` | pages and the shells that serve only this app: flow, copy, or framing that means nothing outside it |

Nothing under `components/` imports from `lib/`: a component's own shape is declared locally, and the types, constructors, data, and copy it needs arrive as props.

**One definition per piece of knowledge (comments included)**

| Knowledge | Home |
|---|---|
| copy | `lib/copy.ts`; one table per language, a component spells no word of its own and takes the words as props |
| current language | `lib/locale.tsx`; `use_copy()` for the words, `use_locale()` for the switch |
| content | `lib/outro.ts` |
| box appearance, solid | `ui/inputs.tsx` |
| box appearance, dashed, and the pieces built on it | `ui/dashed.tsx` |
| motion | `ui/tokens.ts` |
| keyboard focus modality | `lib/keyboard_modality.ts` |
| fully clickable row, and the destructive line beside it | `ui/link_list.tsx` |
| two-press confirmation | `ui/confirm.ts` |
| a row of peer actions | `ui/action_group.tsx` |
| footer lines | `pages/page_footer.tsx` |
| canvas geometry | `lib/frame.ts` |
| survey catalog and question edits | `lib/survey/catalog.ts` |
| fixed survey questions | `lib/survey/fixed.ts` |
| index tables | `_registry.ts(x)` |

**Image capture** (`lib/image.ts`)

- Saving an image means putting the on-screen copy into an SVG and letting the browser draw it onto a canvas — one button per output, no second rendering path.
- The viewport is the `data-card` block: clone the shell with its CSS, lay the shell out at the design width, then shift it left by the gap the centering left.
- The design widths and ratios are hardcoded in `OUTPUTS`; before capture the shell is mounted on an off-screen stage and laid out at that width.
- What goes into the `<img>` is a `data:` URL and **must not go back to `blob:`** — Chromium treats an SVG with a `foreignObject` inside a blob as cross-origin, which taints the canvas so `toBlob` throws a SecurityError (Firefox does not taint, so only Chromium shows it; measured 2026-09).
- The design width only fixes the breakpoint, not the card width (pinning `min-width` would override the width cap); on the clone the `data-card` width is pinned back and the height comes from the card, and "at least one viewport tall" is stripped from the clone. Leave a margin of at least a quarter of the longer side of **the captured block** around the canvas, pad to the ratio, and hardcode the scale at 2.

**Behaviour**

- Keep controls and the card separate: the final page has no controls, going back is by clicking anywhere, and actions live in the third wizard step.
- Footer lines are one list (`ui/link_list.tsx`): navigation is `nav > ul > li > a` and the destructive line is a `<button>` in that same list, all stacked tight; links are muted at rest and blue with an underline on hover, the destructive one is red, armed by the first press and run by the second, with the confirmation itself in `ui/confirm.ts`, and it is always the last line however a page orders its list. Which lines a page carries is that page's own call (`footer` on `PageShell`); the footer only knows what each line is. A page that only needs to go back leaves that to the footer; a flow's own exits and advances still live in its action row. The language line is a plain action, not a destination: it names the other language in that language's own spelling and switches on the first press.
- Back to the wizard: each step is its own page, content that has taken shape stops on the last step, and the step you were viewing is the address itself (one hash per step) — so refresh, history, and links from other pages all keep it. The four button variants differ only in color (40px outer height, 32px padding, 1px border); the four generate actions keep that box and stack one per line on narrow screens, and dangerous actions rely on color and wording.
- Home is not a route: it is where a hash that names no page lands (empty included), so `App` renders the page that name matches, or the home fallback, and leaving a page just clears the hash.
- Defaults are first-run seeds, not fallbacks: card and survey data initialize only when their key is absent, and an existing empty survey list is a user deletion that stays empty. Delete data in the footer removes this app's card (current and legacy), survey, draft, and language keys, then reloads into first-run defaults; it is the only reset path.
- Language: the interface speaks Chinese and English, and every word it shows comes from `COPY` (`lib/copy.ts`) — one complete table per language, so a missing or extra sentence fails typecheck. The current language starts from the browser and is remembered; it drives the copy, the switch itself, and `<html lang>`, and it never touches user content (`lib/outro.ts`, `surveys/*`, the card archive), which is written by the user and stored as it is.

**Survey views**

- A survey is a questionnaire-shaped view of the current card, not a blank form and not a source of content; its answers exist only in the open form.
- Every survey always asks the page title and footer as fixed questions; they are not editable and not part of the stored question list (`lib/survey/fixed.ts`).
- The editable questions are only metadata rows and text blocks. A question with no default options is a blank single-line (metadata) or multi-line (text block) input; one or more default options turn it into a single-choice that still allows writing your own answer.
- The option control has one implementation, `ChoiceInput`: customizable by default; the question-type control passes `customizable={false}` and shares the same option and keyboard-focus styling.
- Surveys are plain storable data: `surveys/*` are seeds copied into `outro.surveys.v2` only when that key is absent; after that built-ins and custom views are one list, and every one can be edited or deleted (deletion is permanent, never reseeded).
- Questions have no prefill of their own; the form reads the card, so an empty slot stays empty. Finishing a survey always writes the fixed title and footer (leaving them empty clears them), updates an asked metadata row or text block in place and drops it when cleared, and leaves everything the survey did not ask alone.
- The manager lives at `#surveys`, the editor at `#surveys/<id>`, and a new view is drafted at `#surveys/new`. The editor autosaves its draft in `localStorage`: Save writes it to the catalog and returns to the list, while Back asks for confirmation and discards it, so a new view exists only after Save and survives a browser interruption.
- A survey has no description of its own: home and manager cards carry no descriptive line, and the survey and editor pages share one summary of what a survey view is. A survey title or question label may be empty; the editor shows a placeholder for each.
- In the editor every question is its own panel and Add question is a block-level dashed action; there is no questions wrapper. Answering starts from the home page cards; the manager and the editor only edit, save, or delete views. The edit tile on the home page is not a survey: it links to the wizard, which asks nothing.

**Naming (Rust style)**

| Kind | Case | Example |
|---|---|---|
| types, interfaces, components | UpperCamelCase | `CardData`, `MetaEditor` |
| constants | SCREAMING_SNAKE_CASE | `DEFAULT_CARD`, `BARE_INPUT` |
| everything we name ourselves — functions, variables, fields, props, files | snake_case | `resolve_outro`, `footer_text`, `on_click`, `page_shell.tsx` |

Names that belong to the platform keep their own spelling: intrinsic-element props (`onClick` on a `<button>`, while our own prop is `on_click`), framework hooks (`useState`), browser APIs (`localStorage`), test matchers, Tailwind and Catppuccin classes, and the old-archive keys in `persist.ts`.

**Style**

- One-line expressions in a module use `const` arrows, and anything needing a block uses a `function` declaration; components are always `function` — the same kind of thing does not switch style for convenience.
- Identifiers, error and log messages, test titles, commit messages, and documentation (README, this file) are in English; comments are Chinese and single-line, design intent only, never implementation, values, or class names; no comment inside JSX; migration anchors only recognize old archives.
- Do not write custom CSS; the only exceptions are `.safe-area` and the `@custom-variant press` in `style.css`. Tailwind's scan sources are hardcoded in `style.css` as `source(none)` + `@source`, so adding a directory means adding a line.
- Keyboard: every interactive element is reachable and operable with Tab and Enter/Space; focus is the shared green outline from `ui/tokens.ts`, on the focused control or the box that holds it; anything clickable has a keyboard path to the same action. Mouse and touch focus never draw the outline on other controls: text fields opt out of native `:focus-visible`, and only a field box responds, by turning its border the theme color whenever it holds focus, since a caret alone is too thin to read; the green ring stays a keyboard-only signal. That modality starts on Tab, or on a navigation/activation key outside a text field, and any pointer down clears it.

## Responsive

| Topic | Rule |
|---|---|
| Breakpoints | width-only (the numbers live in `@theme`, and there are no width numbers in code): narrow < 30rem (`narrow:`), medium (default), large ≥ 64rem (`wide:`); `landscape:` / `portrait:` are retired |
| Measuring | narrow and wide measure the box (container queries): in a page the box is the page width, and when capturing it is the design width; `PageShell` is the only place that measures; write the conditions as `(width >= number)` / `(width < number)` |
| Narrow flow | one-dimensional: containers carry no horizontal padding, surfaces touch the edges and lose their side borders and corners, and that padding is carried once by the text and controls themselves via `px-inset` (the only 16 in the app); bare controls, and bare text and lists inside edge-touching surfaces, carry it themselves |
| Metadata rows | stack vertically on narrow screens (the same rule for the editor and the list): the name and value count as one item, tighter within an item than between items; the final page is the exception |
| Wrapping | decided by the breakpoint or by content: structure is hardcoded per breakpoint (footer ends, action row, two columns), and `flex-wrap` is only for rows whose count is decided by data |
| Motion | gradients only, listed in `tokens.ts` (opacity, text color, background color, border color, display); 150ms, ease-out, no bounce, and nothing moves under `motion-reduce`; geometric quantities are not interpolated; no animation across breakpoints |
| Press | clickable things write `press:` (a hover wrapped in a media query plus a bare active state); `hover:` alone gives no feedback on touch devices; the feedback is the element changing its own color, with no displacement and no shape change |
| Final page | `OutroPage` follows all three breakpoints and is the screen that gets screenshotted: what must stay consistent is the column (one row) width, and the container cap is back-calculated from that width; it is centered both ways and falls back to the top when the content is taller; the three sections share one flex column with 12px spacing, and only the wide breakpoint splits into columns; a section with nothing in it (an empty body column included) is not rendered, so on wide the remaining column fills the whole body; the structure does not change per breakpoint |

## Content and copy

| Topic | Rule |
|---|---|
| Where copy lives | Copy a page or step shows goes into `COPY` (`lib/copy.ts`), whole-sentence descriptions included, with one table per language; nothing under `components/` spells a word of its own, it takes the words a caller may vary as props, and it never imports `lib/copy` or `lib/locale`; `surveys/*` is content data, and `DEFAULT_CARD` prefills and `persist.ts` old-archive literals are content truths and migration anchors, so they do not go in |
| Category names | spell them out in full; options are common values rather than the full set; long single-choice keeps a custom option, and what you type yourself still reaches the outro page |
| Long-answer options | whole paragraphs laid out vertically as full-width blocks, and tapping one fills the whole paragraph into the box; they are mutually exclusive, the box appears only after tapping the custom option, and × reverts |
| No fallback copy | the title block including its rule, and the footer signature line, do not render; spacing on conditional rendering uses `gap`; placeholder hints are limited to the hide option, write-your-own in the custom form, and the blank survey title and question label; a prefill that is not shown is not written |
| Empty and long text | empty answers are dropped; an empty list section shows a dashed hint (the hint carries only its inner padding, and on narrow screens the list padding is written on the branch that has content), while an editor's empty state rides on its add button instead of a separate hint; nothing is truncated, and long text wraps |
| No breakpoint wording | copy is not tailored to a breakpoint: do not write directions or imply structure (right side, top right, step N all break), and point at positions with coarse wording that does not change per breakpoint |

## Environment

| Topic | Fact |
|---|---|
| Stack | Vite + Preact + TS (strict) + Tailwind v4 + `vite-plugin-singlefile`; icons from `lucide-preact` (on demand); no library for image capture |
| Repository | `omninbs/outro`, online at https://omninbs.github.io/outro/; data is stored in localStorage (`outro.card.v2`, migrated from old keys, `outro.surveys.v2`, editor drafts in `outro.survey.draft.v2`, and the language in `outro.locale.v1`) and there is no backend |
| Favicon | `src/assets/favicon.svg` is the only static asset; `index.html` references it with the `?inline` query so the build keeps it a data URI inside `dist/index.html`, and it must stay out of `public/` or the single-file handoff loses it |
| Release | pushing to main runs deploy.yml automatically (it runs the gate above; cancel stuck runs in Actions); to hand someone a file, `cp dist/index.html dist/outro.html` (opens over `file://`); `viewport-fit=cover` and `.safe-area` come as a pair, and deleting the meta silently disables it |
