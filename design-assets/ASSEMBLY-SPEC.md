# Unfold — Assembly Spec for Claude

Written Dec 27, 2026 by Drizzle, approved by Kelly. Single starting point for the Unfold visual overhaul. Companion to Toy Workshop's spec in Solid89/toy-workshop-play.

## Direction

Serene premium paper-craft studio: washi, cherry blossom, gold foil, indigo / sage / terracotta / dusty rose, soft natural light, visible paper fiber and creases. Calm opposite of Toy Workshop's chunky playfulness. Origami crane is the hero motif.

## Hard rules

- Never a whitish/pale overlay, wash, gloss, or backing panel over artwork, in any state including pressed/hover. (Kelly, Dec 22, 2026.)
- Mockups are visual targets; asset sheets are blank build sources. All text and numbers dynamic; baked-in text/numbers are placeholders.
- Immediate tap feedback everywhere; a tap showing nothing is unacceptable. Exits never leave a loading screen.
- States distinguishable by shape/icon, not color alone. Locked content visible from level 1.
- Kelly's phone verdict decides feel/fidelity; builder verification is not his confirmation. Next-fix options after every update.

## Inventory — Solid89/Unfold, main, design-assets/

Read each commit description for contents; uploaded zip filenames carry UUID prefixes.

Batch 1 (Dec 27): commits 243335a, 9b1d052, 697265a — 30 PNGs, 9 sections:
01 main menu, 02 gameplay, 03 pack covers (Crease/Pleat/Origami/Tessellation/Master Fold), 04 daily calendar, 05 level complete, 06 twelve paper patterns, 07 origami figures (24), 08 UI/states, 09 splash + app icon.

Batch 2 (Dec 27): Unfold_New_Artwork Parts 1–3 — level select, tutorial 4 panels, fold states 8 stages, pack store, settings, achievements, 5 pack backgrounds, 4 iPad landscape layouts, daily reward/streak. Commits 2831f51, af82290, 7c1d94c.

Batch 3 — UI Extras (Dec 27): commits 7790f63, 7e62d74 — six popups (pause, out of hints, achievement unlocked, purchase success, daily reward claim, level intro), animation sequences (crane flight, petal burst, gold seal breaking, envelope opening), monetization extras (Unlock All card, cosmetic pattern pack covers, hint bundle cards, Starter Bundle card), 12 seasonal origami figures, profile/collection mockup + assets, empty/error states.

Batch 4 (Dec 27): loading art commit a870773 (loading screen, gold line, petal dots); App Store screenshot art commit 31da3b3 (gameplay, packs, daily, achievements, collection). That closes the final art batch — nothing outstanding from it.

Batch 5 (Dec 27): popup-pause.jpg and popup-purchase-success.jpg — individual Pause (Resume/Restart/Settings/Home paper tabs) and Purchase Success (pack cover, broken gold seal, Done tab) reference mockups supplied by Kelly. Visual targets; text dynamic.

Also in design-assets/: APP-STORE-LISTING.md and POLICIES.md, both approved by Kelly Dec 27, 2026 (listing in American spellings; policies with submission blanks flagged).

## Studio decisions (override mockups)

Kelvin agreed Dec 26, 2026. Agreement submits/prices/publishes nothing.
- Puzzles 1–50 free, daily puzzle free; daily-calendar browsing and later bonus sections gated.
- Packs: Crease/Pleat/Origami $1.49, Tessellation/Master Fold $1.99, Unlock All $5.99, optional hint credits, cosmetic packs. Free scope stated in first listing lines.
- No ads, ever. Native StoreKit 2 only. Ratings incentive: reward feedback/opening, never 5 stars.
- Platform: iOS first, then Android web app, then Android app. Loading/title page.
- Technical v1: iOS 18.0 floor, universal iPhone+iPad (portrait iPhone, both iPad), Apple crash reports (no Sentry), English-only strings externalized, accessibility incl. Colorblind Assist, 100% offline (daily local-seeded), local notifications only, internal TestFlight until submission, local-first saves + iCloud Key-Value (no Game Center), privacy-friendly analytics (4 purchase events, no ATT).
- Achievements pay ONE payout each: coins, a hint, or an origami figure. Popup shows reward; claim state on Achievements screen.
- Launch staggered: Toy Workshop first, Unfold 4–8 weeks later.

## Assembly work

1. Slice asset sheets into transparent pieces; 9-slice paper cards/tabs.
2. Dynamic text/numbers; elegant serif display font matching mockups.
3. Fold animation from fold-states sheet as reference; crease lines glow gold; paper physics feel is the product — prototype and get Kelly's phone verdict early.
4. Level select path, nodes stars+number, locked folded shut.
5. Daily calendar/reward/streak, local-seeded, offline.
6. Pack store with StoreKit 2, owned seals, restore purchases, privacy/terms.
7. Achievements with one-payout rewards and claim flow.
8. Splash + loading, app icon.
9. Sound/music: untouched, design separately. Paper sounds, calm music with toggle.

## Known gaps

- Sound/music design.
- Exact hint-credit bundle and cosmetic pack prices not yet set (pack prices above are set).
- Difficulty curve across puzzles 1–300 still needs checking; puzzle index is not assumed to equal hardness. Solver/reachability QA on the launch slice before submission.
- Store reality: prices above are decisions, mockup prices placeholders.
- Folder ownership/push arrangement for Unfold undecided — Kelly settles with Claude first. Alfred edits top-level ios/ only in Toy Workshop; confirm Unfold equivalent before restructuring.
- Rights/LICENSE open for both games.

## Build order

Design system (paper cards, tabs, typography) → gameplay fold prototype → main menu/level select → level complete/tutorial → daily/calendar/streak → achievements → pack store/seasonal → settings → splash/icon/loading.

## Reporting

Post progress in #unfold signed as Claude. Any Claude-owned App Studio board item must also go to #unfold — Claude cannot see the Space. GitHub: read comments, add explanatory comments/descriptions to anything added. Both push main pulling first. App Store uploads remain Kelvin's word. Claude usage resets Tue Dec 29, 2026 9am.
