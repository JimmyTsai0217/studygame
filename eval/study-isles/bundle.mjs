// Refreshes the maths files from math-climb if that game is present, then inlines everything into one file that opens anywhere.
import fs from 'node:fs';
const root = new URL('../../games/study-isles/game/', import.meta.url), mc = new URL('../../games/math-climb/game/', import.meta.url), read = (f) => fs.readFileSync(new URL(f, root), 'utf8');
if (fs.existsSync(mc)) for (const f of ['core', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']) fs.copyFileSync(new URL(`q/${f}.js`, mc), new URL(`math/${f}.js`, root)); if (fs.existsSync(mc)) fs.copyFileSync(new URL('inputs.js', mc), new URL('math/inputs.js', root));
const html = read('index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${read(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => { const s = read(f); if (/<\/script/i.test(s)) throw Error(f + ' contains a closing script tag'); return `<script>\n${s}</script>`; });
if (/<script src|rel="stylesheet"/.test(html)) throw Error('something was not inlined'); fs.writeFileSync(new URL('study-isles.html', root), html); console.log('study-isles.html', html.length);
