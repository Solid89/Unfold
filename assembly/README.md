# Unfold assembly: design system

The visual overhaul described in `design-assets/ASSEMBLY-SPEC.md`, built on the `assembly` branch so nothing here reaches the live game until it is approved.

- `index.html` is the design-system page: paper tabs, paper sheet, round badges, paper-chip choice, dividers, rewards. Open it from a web server (it loads fonts and images).
- `ds.css` holds the tokens and components. Hard rules from the spec are written into it: pressed states get darker and never paler, a tap shows at once, no text selection, and a state is never told by colour alone (a locked tab has a wax seal, muted sound is a slashed speaker).
- `art/` holds pieces cut out of the sheets in `design-assets/` by `tools/slice_art.py`, converted to WebP. `tools/soften_shadows.py` turns the beige drop shadow that came with the objects into a real soft shadow. `wood.jpg` is generated, not photographed.
- `fonts/` are Cormorant Garamond (display) and Shippori Mincho (text), both under the SIL Open Font License; the licences sit beside them.

Known flaws: the butterfly still has small pale slivers between its wings, and the fan has a faint trace of shadow. Neither is used yet.
