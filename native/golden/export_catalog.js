// Writes the catalog: the worlds, seasonal events, festivals, weekend puzzles and season puzzles with their pars, for the native port.
//   node native/golden/export_catalog.js
//   native/UnfoldCore/Sources/UnfoldCore/Resources/catalog.json
// The web game in ../../game is the specification; this only reads it.
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'game'); require(G + '/engine'); require(G + '/more');
const L = require(G + '/levels'), { WEEKENDS, SEASONS } = require(G + '/extra'), PARS = require(G + '/pars');
const pz = (id, list) => list.map(([name, src], i) => { if (PARS[`${id}-${i}`] == null) throw Error('no par for ' + id + '-' + i); return { name, src, par: PARS[`${id}-${i}`] }; });
const bare = ([src, par]) => ({ src, par });
const o = (obj, ...keys) => Object.fromEntries(keys.filter(k => obj[k] !== undefined).map(k => [k, obj[k]]));
const catalog = {
  later: L.LATER,
  worlds: L.WORLDS.map(w => ({ ...o(w, 'id', 'name', 'color', 'need', 'note', 'tip'), fig: w.fig, puzzles: pz(w.id, w.puzzles) })),
  events: L.EVENTS.map(e => ({ ...o(e, 'id', 'name', 'from', 'to', 'color', 'ink', 'fig', 'blurb'), puzzles: pz(e.id, e.puzzles) })),
  festivals: L.FESTS.map(e => ({ ...o(e, 'id', 'name', 'from', 'to', 'color', 'scene'), puzzles: pz(e.id, e.puzzles) })),
  seasonNames: L.SEASON_NAMES,
  seasonKeys: Object.keys(SEASONS),   // their order matters: a season's paper is picked by its place here
  seasons: Object.fromEntries(Object.entries(SEASONS).map(([k, v]) => [k, v.map(bare)])),
  themes: L.THEMES,
  weekends: WEEKENDS.map(w => w.map(bare))
};
const dir = path.join(__dirname, '..', 'UnfoldCore', 'Sources', 'UnfoldCore', 'Resources');
fs.writeFileSync(path.join(dir, 'catalog.json'), JSON.stringify(catalog));
console.log(catalog.worlds.length, 'worlds,', catalog.events.length, 'events,', catalog.festivals.length, 'festivals,', Object.keys(catalog.seasons).length, 'season sets,', catalog.weekends.length, 'weekend sets,', catalog.themes.length, 'themes');
