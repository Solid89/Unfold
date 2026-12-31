# Unfold assembly: design system

The visual overhaul described in `design-assets/ASSEMBLY-SPEC.md`, built on the `assembly` branch so nothing here reaches the live game until it is approved.

- `index.html` is the design-system page: paper tabs, paper sheet, round badges, paper-chip choice, dividers, rewards. Open it from a web server (it loads fonts and images).
- `ds.css` holds the tokens and components. Hard rules from the spec are written into it: pressed states get darker and never paler, a tap shows at once, no text selection, and a state is never told by colour alone (a locked tab has a wax seal, muted sound is a slashed speaker).
- `art/` holds pieces cut out of the sheets in `design-assets/` by `tools/slice_art.py`, converted to WebP. `tools/soften_shadows.py` turns the beige drop shadow that came with the objects into a real soft shadow. `wood.jpg` is generated, not photographed.
- `fonts/` are Cormorant Garamond (display) and Shippori Mincho (text), both under the SIL Open Font License; the licences sit beside them.

Known flaws: the butterfly still has small pale slivers between its wings, and the fan has a faint trace of shadow. Neither is used yet.

## Pages (build order so far)

`launch.html` (splash, then the menu), `loading.html` (loading screen, `?next=page.html`), `menu.html`, `levels.html`, `play.html` (the real game, skinned), `daily.html`, `achievements.html`, `packs.html`, `settings.html`. The splash and loading pictures have their baked-in progress bars patched out so the gold line and petals are drawn live, and the line fills as the next screen's files really load. `icons/` holds web icons made from `design-assets/app-icon-1024.jpg` (including a maskable one); the shipped game still uses its old icons until this is merged, and `ios/` is Alfred's to update.
