// Inlines every script and stylesheet so the game is one file that opens anywhere.
import fs from 'node:fs';
const root = new URL('../../games/math-climb/', import.meta.url), read = (f) => fs.readFileSync(new URL('game/' + f, root), 'utf8');
const html = read('index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${read(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => { const s = read(f); if (/<\/script/i.test(s)) throw Error(f + ' contains a closing script tag'); return `<script>\n${s}</script>`; });
if (/<script src|rel="stylesheet"/.test(html)) throw Error('something was not inlined');
fs.writeFileSync(new URL('game/math-climb.html', root), html); console.log('math-climb.html', html.length);
