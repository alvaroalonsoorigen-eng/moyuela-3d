// Comprueba lo que va encima de la calle: farolas, faroles, señales, postes, papeleras, bolardos, bancos, tapias sueltas y árboles.
// Cada pieza, apoyada en el suelo o en una pared real, fuera de la calzada y sin atravesar casas, tapias, aleros ni puertas.
// Uso: node scripts/asientos.mjs [-v]   (no cambia nada)
import { createServer } from 'vite'; import { readFileSync } from 'node:fs';
const R = process.cwd();
globalThis.location = { search: '', origin: 'http://x', pathname: '/' }; globalThis.addEventListener = () => {}; globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { getElementById: () => null, addEventListener() {} }; globalThis.localStorage ??= { getItem: () => null };
globalThis.fetch = async (u) => { const b = readFileSync(R + '/public/data/' + String(u).split('data/')[1]); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const s = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const M = (f) => s.ssrLoadModule('/src/mundo/' + f + '.ts'), D = await s.ssrLoadModule('/src/datos.ts'), d = await D.cargarDatos();
(await M('propio')).suelosPropios(d); const suelo = (x, z) => D.alturaSuelo(d, x, z);
const urb = (await M('urbano')).mallaUrbano(d, suelo); (await M('edificios')).mallaEdificios(d.edificios, suelo, d, (await M('pisos')).pisable([(await M('calles')).mallaCalles(d), urb.malla], suelo)); (await M('mobiliario')).mallaMobiliario(d, suelo);
const A = await M('asiento'), t = A.sitioDe(d), mal = [], f = (v) => v.toFixed(2), av = (q, p) => mal.push(`${p}: ${q.t} en ${f(q.x)}, ${f(q.z)} (leída en ${q.de.map(f).join(', ')})`);
for (const [id, q] of A.PUESTOS) {
  const mov = Math.hypot(q.x - q.de[0], q.z - q.de[1]);
  if (q.t === 'farola_pared') { const w = t.fachada(q.x + 0, q.z); if (!w || w.D > 0.05) av(q, 'SIN PARED'); if (q.y + 0.12 > w.ale) av(q, 'SOBRE EL ALERO'); if (process.argv[2]) console.log(id, q.t, f(q.x), f(q.z), 'movida', f(mov), 'altura', f(q.y - suelo(q.x + w.n[0] * 0.4, q.z + w.n[1] * 0.4))); if (mov > 2) av(q, `MOVIDA ${f(mov)} m`); continue; }
  const c = t.calzada(q.x, q.z), w = Math.min(t.dMuro(q.x, q.z), t.dTapia(q.x, q.z));
  if (process.argv[2]) console.log(id, q.t, f(q.x), f(q.z), 'movida', f(mov), 'calzada', f(c.m), 'pared', f(w), c.n);
  // La anchura de casi todas las calles va de fachada a fachada: al pie de una pared no estorba. La farola de fundición es de la plaza de la iglesia, sin aceras.
  if (c.m > 0.05 && w > 0.9 && !(q.x === 109.8 && q.z === 11.4)) av(q, `EN CALZADA ${f(c.m)} m de ${c.n}, pared a ${f(w)}`);
  if (t.enCasa(q.x, q.z) || w < q.r) av(q, 'EN LA PARED'); if (suelo(q.x, q.z) + q.alto > t.techo(q.x, q.z, 0.1)) av(q, 'ATRAVIESA EL ALERO');
  if (t.puerta(q.x, q.z)) av(q, 'DELANTE DE UNA PUERTA'); if (mov > 2.5) av(q, `MOVIDA ${f(mov)} m`);
}
for (const p of d.mobiliario) if (!['farola_pared', 'farola_pie', 'papelera', 'bolardo'].includes(p.t)) { const q = { ...p, de: [p.x, p.z] }, c = t.calzada(p.x, p.z); if (process.argv[2]) console.log(p.t, p.x, p.z, 'calzada', f(c.m), 'pared', f(Math.min(t.dMuro(p.x, p.z), t.dTapia(p.x, p.z)))); if (c.m > 0 && Math.min(t.dMuro(p.x, p.z), t.dTapia(p.x, p.z)) > 0.6) av(q, `EN CALZADA ${f(c.m)} m de ${c.n}`); if (t.enCasa(p.x, p.z) || Math.min(t.dMuro(p.x, p.z), t.dTapia(p.x, p.z)) < 0.4) av(q, 'CONTRA LA PARED'); if (t.puerta(p.x, p.z, 0.8)) av(q, 'DELANTE DE UNA PUERTA'); }
for (const [x, z] of d.arboles) if (Math.abs(x) < 400 && Math.abs(z) < 400) { const c = t.calzada(x, z), q = { t: 'árbol', x, z, de: [x, z] }; if (c.m > -0.3) av(q, `EN CALZADA ${f(c.m)} m de ${c.n}`); if (t.enCasa(x, z) || t.dMuro(x, z) < 0.3) av(q, 'EN LA PARED'); if (t.dTapia(x, z) < 0.25) av(q, 'EN LA TAPIA'); }
console.log(mal.sort().join('\n')); console.log(`\n${A.PUESTOS.size} piezas y ${d.arboles.length} árboles, ${mal.length} avisos.`); process.exit(0);
