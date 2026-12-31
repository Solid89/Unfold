# Store proposal: product ids and paper packs (for Kelly to approve or change)

Nothing here is registered in App Store Connect. Prices are the ones Kelly approved on Dec 27, 2026. Ids follow Alfred's `com.gettribune` scheme (`com.gettribune.unfold.<id>`); Apple ids can never be reused or renamed once created, so please read them carefully. The short names on the left are what `UnfoldCore` already uses.

## Products

| Short name | Proposed App Store id | Type | Price | Gives |
|---|---|---|---:|---|
| crease | `com.gettribune.unfold.pack.crease` | non-consumable | $1.49 | puzzles 51–100 |
| pleat | `…pack.pleat` | non-consumable | $1.49 | puzzles 101–150 |
| origami | `…pack.origami` | non-consumable | $1.49 | puzzles 151–200 |
| tess | `…pack.tessellation` | non-consumable | $1.99 | puzzles 201–250 |
| master | `…pack.masterfold` | non-consumable | $1.99 | puzzles 251–300 |
| all | `…pack.unlockall` | non-consumable | $5.99 | puzzles 51–300 (not papers) |
| h10 | `…hints.10` | consumable | $0.99 | 10 hints |
| h35 | `…hints.35` | consumable | $1.99 | 35 hints |
| h100 | `…hints.100` | consumable | $3.99 | 100 hints |
| sakura | `…papers.sakura` | non-consumable | $1.49 | Sakura paper collection |
| indigo | `…papers.indigonights` | non-consumable | $1.49 | Indigo Nights collection |
| gold | `…papers.goldfoil` | non-consumable | $1.99 | Gold Foil Deluxe collection |
| starter | `…bundle.starter` | non-consumable | $2.99 | 30 hints + Sakura |

Notes: the Starter Bundle is a non-consumable so Restore Purchases brings back the Sakura papers; its 30 hints are granted once, on the first purchase, and cannot be restored (Apple cannot restore consumables). Hint credits are per account and merge across devices in the rules already written. Pack numbers 51–300 are split 50 per pack. Unlock All is worth it once two or more packs are missing ($8.45 for all five packs).

## What each paper pack holds (proposal)

Today every patterned paper in the game is earned by playing (about 40: seasons, weekends and festivals) and any can be the reverse side of a sheet. The packs are **extra** papers that cannot be earned, so nobody loses anything by not buying. I suggest **12 new back papers per pack**, using the three existing paper tiles as the first of each:

- **Sakura ($1.49):** pink and cream, 12 papers: blossoms, petals, falling petals, branch, lattice, cloud, plus six colourways. Art: `tile-sakura` is the cover.
- **Indigo Nights ($1.49):** deep blue and night, 12 papers: moons, stars, waves, fireflies, cranes, dusk gradient. Cover: needs new art (`tile-mountain` suits a mountain at night).
- **Gold Foil Deluxe ($1.99):** gold on black, red and cream, 12 papers: foil seigaiha, asanoha, kikko, plain foil and so on, priced higher because foil is costlier art. Cover: needs new art.

**Needs from Kelly:** approve ids and the three pack themes; the 36 paper designs (or "start with 6 each") do not exist yet and would have to be generated. Until they exist the Packs screen can only show the covers.

## Decisions I would like

1. Are the ids acceptable as written?
2. 12 papers per pack, or fewer to start?
3. Should Unlock All include papers? (Today: no.)
