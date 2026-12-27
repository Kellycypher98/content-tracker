# Content Tracker design

Direction: editorial ops ledger. A quiet working surface where the weekly
numbers lead, the pipeline reads as hairline columns, and one indigo accent
marks actions and selection. Same family as the Accessible Design System,
different job: this is a dense daily tool, not a documentation site.

References: designmd.ai (quiet light gallery chrome, mono metadata chips),
minimal.gallery (subtraction, metadata reduced to what matters).

## Tokens

Tokens live in `src/app/globals.css` as `--ct-*` custom properties. A theme
change is a token change, never a component rewrite.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--ct-bg` | `#fafafa` | `#09090b` | Page background |
| `--ct-surface` | `#ffffff` | `#101012` | Panels, board, cards |
| `--ct-surface-muted` | `#f4f4f5` | `#18181b` | Mono chips |
| `--ct-text` | `#09090b` | `#fafafa` | Primary text |
| `--ct-muted` | `#52525b` | `#a1a1aa` | Secondary text, labels |
| `--ct-border` | `#e4e4e7` | `#27272a` | Hairline borders |
| `--ct-border-strong` | `#a1a1aa` | `#52525b` | Inputs, dashed empty states |
| `--ct-accent` | `#4f46e5` | `#818cf8` | Primary actions, selected pills, links |
| `--ct-accent-hover` | `#4338ca` | `#a5b4fc` | Primary hover |
| `--ct-accent-soft` | `#eef2ff` | `#1e1b4b` | Selected and hover wash |
| `--ct-on-accent` | `#ffffff` | `#09090b` | Text on accent |
| `--ct-danger` | `#b42318` | `#f97066` | Form errors, invalid fields |
| `--ct-success-dot` | `#1a7f43` | `#4ade80` | Remake-worthy verdict dot |
| `--ct-warning-dot` | `#b54708` | `#fbbf24` | Promising verdict dot |
| `--ct-flat-dot` | `#71717a` | `#a1a1aa` | Flat verdict dot |
| `--ct-focus` | `#b45309` | `#f59e0b` | Focus ring, kept distinct from accent |

Spacing: 4 point base scale, `--ct-space-1` (0.25rem) to `--ct-space-12`
(3rem). Radius: 0.5rem controls and cards, 0.75rem panels, pill for chips
and filter buttons.

Typography: system sans. Display 2rem to 3.25rem, weight 800, tracking
-0.03em. Section headings 1.375rem. Body 1rem/1.55. Small 0.8125rem to
0.875rem. Mono only for metadata chips and counts. Metrics always use
tabular numbers and right alignment in tables.

## Layout

- Slim sticky top bar: wordmark, `local-first` mono chip, System/Light/Dark
  theme toggle with `aria-pressed`. Theme choice persists in local storage;
  System follows `prefers-color-scheme`.
- Summary strip first: four headline numbers divided by hairlines, then the
  next action. One number per cell, period stated in the label.
- Pipeline board: six hairline columns inside one bordered surface, column
  count in mono, cards flat with a border that strengthens on hover. Search
  plus stage filter pills above it, live result count, clear-filters action,
  designed empty states per column and for zero search results.
- Add idea and log engagement as two panels; weekly review as a table with
  right-aligned tabular metrics and verdict as dot plus word.
- Phone: summary becomes two columns, board columns scroll horizontally at
  78vw, forms stack. Nothing is hover-only.

## Component patterns

- Buttons: primary is solid accent, quiet is hairline with muted text, card
  Back/Next are hairline and wash accent-soft on hover. Back is disabled in
  Idea, Next is disabled in Reviewed, so state is honest.
- Filter pills: real buttons, `aria-pressed`, selected is accent-soft with
  accent text and border.
- Forms: real labels, hints before errors, errors in danger colour wired
  with `aria-describedby` and `aria-invalid`. Blank non-follower views stay
  unknown and the hint says so. Success confirms in place through a polite
  live region, no modal.
- Focus: 3px `--ct-focus` outline with 2px offset on every interactive
  element, skip link to the pipeline.
- Motion: 140ms to 160ms colour and border transitions, 1px press on
  buttons. Nothing moves layout. `prefers-reduced-motion` removes it all,
  `forced-colors` gets CanvasText borders.

## Do and do not

Do: keep chrome neutral and let numbers carry weight; state the period next
to every total; keep unknown metrics visibly unknown ("not shown"); design
the empty state before the full one.

Do not: add gradients, glows or neon; use emoji as icons; colour one word
of a headline; put an eyebrow label over every heading; invent metrics or
round unknown values to zero; bury the primary action below decoration.

## Honest limits

Contrast ratios follow the Accessible Design System token choices but have
not been measured with an automated checker in this app yet. No screen
reader testing yet. The board scrolls horizontally on phone rather than
reflowing into a list.
