// Junta la web compilada y los datos en un solo HTML que se abre con doble clic, sin internet.
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
const raiz = new URL('..', import.meta.url), lee = (r, e) => readFileSync(new URL(r, raiz), e);
// En la web el motor va en un archivo aparte; aquí todo tiene que ir en uno solo.
const tmp = mkdtempSync(join(tmpdir(), 'archivo-')), T = pathToFileURL(tmp + '/');
await build({ logLevel: 'error', build: { outDir: tmp, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { inlineDynamicImports: true } } } });
const activos = readdirSync(new URL('assets/', T));
const js = lee(new URL('assets/', T).href + activos.find((f) => /^index.*\.js$/.test(f)), 'utf8').replaceAll('</script', '<\\/script');
const css = lee(new URL('assets/', T).href + activos.find((f) => f.endsWith('.css')), 'utf8');
const datos = lee('public/cocido/pueblo.json', 'utf8').replaceAll('<', '\\u003c');
const terreno = lee('public/data/terreno.bin').toString('base64');
const b64 = (r, t) => `data:${t};base64,${lee(r).toString('base64')}`;
// Materiales en su versión ligera: los nombres de id son los que busca aparejo.ts.
const mats = readdirSync(new URL('public/mat/512/', raiz)).map((f) => {
  const u = b64('public/mat/512/' + f, 'image/webp');
  return [`512/${f}`, `1024/${f}`].map((n, i) => i ? `<script type="text/plain" id="mat-${n.replace(/\W/g, '-')}" data-de="mat-${`512/${f}`.replace(/\W/g, '-')}"></script>` : `<script type="text/plain" id="mat-${n.replace(/\W/g, '-')}">${u}</script>`).join('');
}).join('\n');
const cocido = readdirSync(new URL('public/cocido/', raiz)).filter((f) => f.endsWith('.letux')).map((f) => `<script type="text/plain" id="coc-${f.replace(/\W/g, '-')}">${lee('public/cocido/' + f).toString('base64')}</script>`).join('\n');
let html = lee(new URL('index.html', T).href, 'utf8').replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
html = html.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\s*/g, '').replace('</head>', () => `<link rel="icon" href="${b64('public/favicon-48.png', 'image/png')}" /></head>`);
// La guía es otra página de la web: en un archivo suelto el enlace no llevaría a ningún sitio, así que se quita de los dos sitios donde sale.
const guia = './que-ver-en-moyuela/', jsUnico = js.replaceAll(guia, '');
html = html.replace(/\s*<p><a href="\.\/que-ver-en-moyuela\/">.*?<\/a><\/p>/, '');
if ((jsUnico + html).includes(guia)) throw new Error('Queda un enlace a la guía en el archivo único');
html = html.replace('</body>', () => `${mats}
${cocido}
<script type="text/plain" id="escudo-letux">${b64('public/escudo.webp', 'image/webp')}</script>
<script type="application/json" id="datos-pueblo">${datos}</script>
<script type="text/plain" id="datos-terreno">${terreno}</script>
<!-- Required Notice: Copyright (c) 2026 noentiendox (https://github.com/noentiendox/pueblo-3d), PolyForm Noncommercial 1.0.0 -->
<script type="module">${jsUnico}</script>
</body>`);
writeFileSync(new URL('Moyuela 3D.html', raiz), html);
console.log(`Moyuela 3D.html: ${(html.length / 1048576).toFixed(1)} MB`);

rmSync(tmp, { recursive: true, force: true });
