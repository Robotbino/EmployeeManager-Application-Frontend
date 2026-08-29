# Employee list is a dense table, narrowed by dropping columns

Status: accepted

The employee list was a grid of fixed 300px cards, each spending a 96px avatar and ~280px of height
to show four fields. Browsing faces is not the job — scanning forty people is. It is now a dense
table. Cards photograph better on a dark ground, which is why this was a real trade-off rather than
an obvious call.

Because a table is the hardest thing to make responsive, the narrowing strategy is part of the same
decision: **columns drop by inverse priority** rather than the table becoming something else.
Employee Code goes first, then Phone, then Email; below 600px Job title folds into the person cell
as a subtitle instead of disappearing. One table, one DOM, one set of styles at every width.

## Considered options

Stacked per-employee blocks on mobile read better on a phone, but mean designing and maintaining two
presentations of the same data — the cost we avoided by declining a card/table view toggle.
Horizontal scroll was rejected because it pushes the row actions off-screen.

## Consequences

- **Employee Code is the first thing to go**, despite being newly surfaced by this work. It is a
  36-character UUID, so it is already truncated to its leading 8 characters with click-to-copy; it
  is the least scannable column and the cheapest to lose.
- Below 600px only the person and the actions survive. That is the floor — if a future column is
  more important than Email, this priority order has to be revisited, not appended to.
