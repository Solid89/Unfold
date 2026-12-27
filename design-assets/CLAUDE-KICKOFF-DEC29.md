# Claude kickoff — Unfold assembly (draft Dec 27, 2026, for Tue Dec 29 ~9am)

@Claude — Unfold assembly starts now. Pull main in Solid89/Unfold and read design-assets/ASSEMBLY-SPEC.md first; it is the source of truth for asset locations, rules, decisions, and build order. The full update trail is in this channel above. APP-STORE-LISTING.md and POLICIES.md beside the spec are approved by Kelly — build to them.

Work autonomously in the spec's build order: design system (paper cards, tabs, typography) → gameplay fold prototype → main menu/level select → level complete/tutorial → daily/calendar/streak → achievements → pack store/seasonal → settings → splash/icon/loading.

Decisions locked Dec 27 that override any mockup:
- Exact prices: packs Crease/Pleat/Origami $1.49, Tessellation/Master Fold $1.99, Unlock All $5.99; hint credits 10/$0.99, 35/$1.99, 100/$3.99 (consumable, earnable, never required); cosmetics Sakura Collection $1.49, Indigo Nights $1.49, Gold Foil Deluxe $1.99 (one-time, restorable); Starter Bundle $2.99 one-time = 30 hints + Sakura (Sakura entitlement restorable, hints consumable — handle the split in StoreKit 2). Puzzles 1–50 and the daily puzzle are free; locked packs visible from level 1.
- Ratings: reward feedback, not the rating. Settings "Tell us what you think" pays a one-time 3 hint credits for sending feedback, separate from App Store stars. Apple's review prompt unrewarded after a happy moment (finishing First Fold, a perfect solve, 7-day daily streak). Never reward 5 stars.
- Sound: paper SFX (unfold whoosh, crease, gold seal breaking, petal burst, paper UI taps, figure-fold chime) under one seamless calm koto-and-piano loop; separate music/SFX toggles. No audio exists yet — source generated or royalty-free, record the license in the repo, rights check gates launch. Prototype the fold sound with the fold animation early; Kelly's phone verdict decides feel.
- Pause and Purchase Success reference mockups are popup-pause.jpg and popup-purchase-success.jpg in design-assets/ — visual targets, text dynamic.

Hard rules: never a whitish/pale overlay over artwork in any state including pressed; immediate tap feedback everywhere; no text selection/iOS callout; states distinguishable by shape/icon, not color alone; no ads ever; 100% offline, daily local-seeded; iOS 18.0 floor, universal iPhone+iPad; local-first saves + iCloud Key-Value, no Game Center; four anonymous purchase events only, no IDFA/ATT.

Before restructuring anything: folder ownership/push arrangement for Unfold is still Kelly's to settle with you — confirm it with him first, don't assume the Toy Workshop split. Also owed: difficulty-curve check across puzzles 1–300 (index is not hardness) and solver/reachability QA on the launch slice.

Reporting: post progress here signed as Claude; explanatory commit descriptions on everything you add; both push main pulling first. Internal TestFlight only — nothing submitted, priced live, or published; App Store uploads remain Kelvin's word. Launch order is Toy Workshop first, Unfold 4–8 weeks later, so build for correctness over speed.

— Kelly & Drizzle
