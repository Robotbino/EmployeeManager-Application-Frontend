# Dark-only warm-charcoal theme

Status: superseded by [ADR 0003](./0003-light-and-dark-with-a-toggle.md)

> The dark-only decision below did not survive review — the ground was called too dark twice, and
> the app now ships both themes. The contrast findings and the warm-charcoal direction still hold
> and still govern the dark palette; only "dark only" was reversed.

Two commits earlier (`1c6cc58`, `f2409a0`) the app shipped a complete light theme — sage `#607456`
on cream `#EEE0CC`. It was coherent but applied at low strength: white cards on cream, hairline
borders, 4–6% shadows, every element at the same visual weight and no anchor anywhere. We inverted
it to a **warm charcoal** ground (`#262420`, brown-olive undertone — deliberately not the blue-grey
slate most dark modes default to) and ship **dark only**.

The palette inverts rather than being discarded: cream stops being the page background and becomes
the primary *text* colour.

## Considered options

Pushing the existing light palette harder, dark + light with a toggle, and a full pivot to a new
palette were all considered. Dark-only won because one theme that is actually tuned beats two that
are each half-finished. Adopting the author's portfolio design system wholesale was also considered
and **rejected** — that ground is neutral `#121212` and its display-oriented type and 1.5rem radii
don't suit a data-dense admin tool. EmployeeManager keeps its own identity.

## Consequences

- **Both brand colours had to be lifted, not reused.** Measured against the ground, sage `#607456`
  gives 3.4:1 and terracotta `#BA6A4C` gives 4.4:1 — both below the 4.5:1 AA floor for body text.
  They ship as `#9CB88E` (7.1:1) and `#C87D57` (4.8:1). Sage is no longer literally `#607456`
  anywhere in the UI, so any external brand asset referencing it is now inconsistent.
- **The ground was too dark twice.** It began at `#1A1917`, was lifted to `#262420`, and was still
  rejected; it now sits at `#3A362F` under ADR 0003. When revisiting, move the whole surface ladder
  together — never individual colours — and re-lift the accents to match.
- **Light remains possible but unbuilt.** All colour goes through semantic tokens and components
  hardcode none, so a light theme is a palette block rather than a rewrite. That token discipline
  is the load-bearing part of this decision; without it, adding light later costs a full re-audit.
- This is an HR tool whose users may sit in bright offices all day — the canonical case *for* a
  light theme. We are betting against that and may need to revisit.
