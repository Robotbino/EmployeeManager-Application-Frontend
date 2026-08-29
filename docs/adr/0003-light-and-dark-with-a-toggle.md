# Light and dark, with a toggle

Status: accepted — supersedes ADR 0001's dark-only decision

ADR 0001 shipped dark-only on a warm charcoal ground. In review the ground was called too dark
twice: once at `#1A1917`, and again after it was lifted to `#262420`. Two corrections in the same
direction is not a tuning problem, it is a premise problem — so the app now ships **both themes**
with a toggle, and follows `prefers-color-scheme` until the user chooses explicitly.

The bet ADR 0001 made — that one tuned theme beats two half-finished ones — lost. What it got
right is why this was cheap: because components referenced only semantic tokens and hardcoded no
colour, adding light meant one palette block, not a rewrite. Exactly one component had reached
past the token layer, and three hardcoded `rgba()` values needed promoting to tokens.

## How it resolves

Light is the base on bare `:root`. Dark is applied by two selectors — `prefers-color-scheme: dark`
guarded with `:not([data-theme='light'])`, and `[data-theme='dark']` — so an explicit choice always
beats the OS, in both directions. The dark values live in a single SCSS mixin that both blocks
include, so those two paths cannot drift apart.

"System" is a real third state, not the absence of a preference: while it is active the app tracks
the OS switching live, and choosing it *removes* the stored value rather than writing one. The
topbar control cycles system → light → dark, showing the current preference as its icon.

## Consequences

- **The dark ground is now `#3A362F`**, considerably lighter than either rejected value. Its
  accents had to be lifted correspondingly (sage `#B8D4AA`, terracotta `#E09E77`) — lifting a dark
  ground compresses contrast, so the palette pays for comfort in accent saturation. Light gets the
  saturated versions back (`#4A5E41`, `#9C4E2F`) because it has the headroom.
- **Every visual change now costs two verifications.** Measured lowest text contrast is 6.16:1 in
  light and 5.04:1 in dark; both clear AA, and both need re-checking whenever a colour moves.
- A blocking inline script in `index.html` applies the stored theme before first paint. Without it
  the page flashes the system theme before Angular boots. It must stay synchronous and stay in
  `<head>`.
- Theme state lives in `localStorage`, so it is per-browser and not shared between devices.
