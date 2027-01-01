# Unfold: animations, no tutorial, same-color paper backs (Jan 1, 2027)

Kelly's directions (relayed by Kelly + Drizzle, Dec 31 and Jan 1). The web game has all of this; the native app should match. The older spec files still list How to play and Language: **those two are gone**.

## Removed
- **How to play** (the four-panel tutorial): gone for new players and from Settings. Level 1's pulsing outlined part teaches the first move. Screen 2 in `NATIVE-SCREEN-SPEC.md` no longer exists.
- **Language** in Settings. Settings now has: Music, Sound, Folding speed, Credits, Privacy, Your progress (Back up, Restore, Add to your home screen), Reset.
- **Wood glare** (the light stripe over the wood): no overlay of any kind over the wood.

## Sheets that move as paper does (`game/sheet.js`)
- **Level complete card and Settings:** fade in and unfold (four panels hinged one under the other, 0.6 s; shading only darkens, never a pale overlay). On the win card the stars wait until it is open.
- **Settings to Credits or Privacy, and back:** the sheet turns over in strips (0.8 s, five strips, 0.09 s apart) to a smaller back side. No fade.
- **Done on Settings:** the sheet crumples into one ball (0.5 s), falls, bounces and rolls off, like a lost star.
  - On a menu page it lands on the tab button under it (the Daily icon bounces, 4 bounces at most) and rolls off.
  - Inside a level there is no tab bar: it bounces once on the colored paper nearest it (that paper bounces like the Daily icon), once on one of Undo, Restart, Hint (random, never the same one twice running), then leaves the screen.
  - Only ever one ball per close.
- Reduced motion skips all of these.

## Pages
- While a page slides in over another, the covered page keeps its own look.
- The sliding page carries its own copy of the wood. It now starts where the page does so that it lines up with the wood under it (it used to jump up by the page's top offset on the last frame, for example Free play to Collection).

## Paper backs
The underside of a turning or folded paper is the same paper as the top (same color, same texture); only the light from the north changes its shade. Before: the turning flap, the flying paper, the napkin/origami folds and the kusudama showed a cream back. A paper design chosen in Settings > Papers still shows on the back (the player's choice).
