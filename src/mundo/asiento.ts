/** Sitio de lo que va encima de la calle. Las lecturas de Street View tienen 1 o 2 m de error: aquí cada pieza busca, lo más cerca
 *  posible de donde se leyó, un punto fuera de la calzada, de las casas, de las tapias y de los aleros; los faroles de brazo se clavan en su fachada.
 *  Se calcula al cocer con las calles y las casas de ese momento. `scripts/asientos.mjs` lo comprueba. */
import { alturaSuelo, dentro, type Datos } from '../datos';
import { alero } from './edificios';
import { HUECOS } from './bordes';

type P2 = [number, number];
type Lado = { a: P2; b: P2; n: P2; L: number; ale: number; vuelo: number };
export type Muro = { p: P2; n: P2; D: number; ale: number; s: number; L: number; u: P2 };

/** Aceras de Capitán Godoy (las mismas líneas que dibuja detalles.ts): están dentro del ancho de la calle, pero no son calzada. */
const EJE: P2[] = [[-54.5, -58.6], [-2.3, 11], [44.6, 46.4], [96.8, 91.7]];
const E = (k: number, s: number, o: number): P2 => { const [a, b] = [EJE[k], EJE[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u[0] * s + u[1] * o, a[1] + u[1] * s - u[0] * o]; };
/** Isleta de los pares, del 22 al 12: una sola acera de las fachadas al bordillo, puesta en planta desde cuatro panorámicas. */
export const ACERA_ISLA: { borde: P2[]; muro: P2[] } = { borde: [[104.9, 87.9], [102.7, 89.1], [100.6, 90.4], [99.4, 91.8], [98.8, 93.2], [98.8, 94.6], [99.4, 95.9], [100.4, 97.3], [102.4, 99.9], [104, 101.8], [105.9, 104.1], [107.6, 107], [108.9, 109.8], [110.3, 112.6], [111.8, 115.6], [113, 117.9], [114.4, 120.2], [116.2, 122.5], [117.5, 124.1], [120, 126.8], [121.6, 128.8]], muro: [[106, 88.2], [110.8, 94.5], [114.2, 98.9], [118.6, 104.5], [119.3, 106.4], [121.2, 113], [122.7, 118], [122.9, 121.6], [118.3, 122.9], [120.5, 125.2], [122.8, 128.2]] };
const ACERAS: { borde: P2[]; muro: P2[] }[] = [
  ACERA_ISLA,
  { borde: [[94.4, 86.5], [94.45, 86.59], [94.53, 86.76], [94.67, 87.02], [94.83, 87.38], [95.03, 87.69], [95.26, 87.98], [95.51, 88.24], [95.79, 88.46], [96.09, 88.64], [96.39, 88.78], [96.72, 88.87], [97.08, 88.93], [97.44, 88.93], [97.83, 88.9], [98.23, 88.81], [98.66, 88.69], [99.08, 88.54], [99.47, 88.37], [99.86, 88.18], [100.23, 87.97], [100.58, 87.75], [100.91, 87.55], [101.21, 87.33], [101.49, 87.12], [101.74, 86.91], [101.97, 86.71], [102.17, 86.52], [102.33, 86.33], [102.49, 86.16], [102.62, 86.0], [102.73, 85.85], [102.82, 85.72], [102.88, 85.62], [102.93, 85.55], [102.95, 85.52]], muro: [[94.9, 86.07], [96.4, 87.5], [99.05, 86.88], [101.5, 86.3], [102.95, 85.46]] }, // calle del Ferial, junto a la tapia
  { borde: [E(0, 32, 2.8), E(0, 86, 2.8), E(1, 2, 2.8), E(1, 50, 1.5), [39.6, 40.9], [41, 41.9], [42.5, 42.55], [44.1, 42.9], [45.7, 42.75], [47.2, 42], [48.6, 40.9], [49.9, 39.7]], muro: [E(0, 32, 7.5), E(0, 88, 7.5), E(1, 0, 7.5), E(1, 50, 9), [43.4, 32.9], [45.8, 34.8], [48, 36.8], [50.1, 39]] },
  { borde: [E(2, 7, 1.4), E(2, 35, 1.4), E(2, 57, 2.4)], muro: [E(2, 7, 10), E(2, 57, 8)] },
  { borde: [[-8.42, 13.09], E(1, 8.7, -6.5), E(1, 50, -7.6), [35.4, 49.6], [37.7, 51.6], [39.4, 52.5], [40.8, 53.6], [41.9, 55], [42.6, 56.8], [42.9, 58.8], [42.6, 60.7], [41.6, 62.2], [40.1, 63.5], [38.6, 64.4], [28.4, 71.1], [22.9, 74.7]], muro: [[-9.74, 14.08], [-8.4, 21], E(1, 8.7, -15), [15.2, 44.1], [18.4, 41.5], [24.1, 46.7], [27.9, 50.4], E(1, 50, -14), [34.2, 54.3], [35.85, 55.29], [37.37, 53.53], [40.47, 56.21], [38.3, 58.73], [36.2, 61.3], [37.3, 64], [21.9, 73.4]] },
  { borde: [[29.9, 73.2], [37.4, 69.5], [45.2, 65.8], [47, 65.2], [48.7, 64.85], [50.6, 64.65], [52.4, 64.65], [54.2, 64.9], [56, 65.4], [57.6, 66.1], [58.9, 67.05], [69.85, 77.5], [78.3, 86.5], [85.3, 93.5], [90.9, 98], [98, 106.5], [100.6, 113], [103.8, 122], [104.5, 129.5]], muro: [[30.5, 74.4], [38.1, 70.7], [46, 67], [50.5, 67.8], [53, 70], [55, 72], [66, 84], [74, 93], [82, 101], [88, 108], [92, 114], [93, 118], [94, 123], [94, 130]] },
];
/** Aceras de la calle San Clemente, trazadas sobre la foto aérea y las fotos del Catastro de 2015. Punto de la calle: metros desde Capitán Godoy y
 *  separación del eje (positiva, lado de la casa naranja). La calzada pasa por debajo hasta la fachada: no puede quedar rendija de tierra en el bordillo. */
const EJE_SC: P2[] = [[-54.5, -58.6], [-99.6, -94.5], [-144.4, -124.3]], QUIEBRO = Math.hypot(45.1, 35.9);
const SC = (t: number, w: number): P2 => { const k = t < QUIEBRO ? 0 : 1, a = EJE_SC[k], b = EJE_SC[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = t - (k ? QUIEBRO : 0); return [a[0] + u[0] * s - u[1] * w, a[1] + u[1] * s + u[0] * w]; };
// La foto aérea va corrida 1,5 m en esta calle; el ancho sale de las fotos de fachada: unos 4 m en el lado naranja y 2,6 en el blanco, que se abre hacia la carretera.
export const ACERAS_SC: { borde: P2[]; muro: P2[] }[] = [
  { borde: [SC(24, 3.3), SC(56, 3.3), SC(59, 3.3), SC(81.3, 3.3)], muro: [SC(24, 6.35), SC(40.1, 6.45), SC(51.7, 6.55), SC(60.2, 6.85), SC(68.9, 7.85), SC(81.3, 9)] },
  // pasada la bocacalle, el bordillo se retranquea
  { borde: [SC(87.8, 6.3), SC(101.2, 6.3)], muro: [SC(87.8, 10.05), SC(93.6, 10.35), SC(99.9, 10.75), SC(101.2, 10.9)] },
  { borde: [SC(31.2, -3.2), SC(56, -3.2), SC(62, -3.2), SC(76, -2.2), SC(89.5, -2.2)], muro: [SC(31.2, -5.65), SC(40.2, -5.85), SC(52.6, -6.25), SC(82.1, -6.45), SC(89.5, -6.7)] },
];
/** Alcorque a la vista en la foto de la casa de la puerta verde, delante del árbol. */
export const ALCORQUE_SC: P2[] = [SC(66.3, -4), SC(67.1, -4), SC(67.1, -3.2), SC(66.3, -3.2)];
const cerca = (x: number, z: number, a: P2, b: P2): P2 => { const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return [a[0] + ex * t, a[1] + ez * t]; };
const dist = (x: number, z: number, a: P2, b: P2) => { const p = cerca(x, z, a, b); return Math.hypot(p[0] - x, p[1] - z); };
/** Alto de la acera dibujada en ese punto sobre el terreno; 0 si no hay. Los bancos apoyan ahí las patas. */
export const sobreAcera = (x: number, z: number) => { const en = (l: typeof ACERAS) => l.some(({ borde, muro }) => dentro(x, z, [...borde, ...[...muro].reverse()].flat())); return en(ACERAS_SC) ? 0.25 : en(ACERAS) ? 0.305 : 0; };

export function terreno(d: Datos) {
  const calz: { a: P2; b: P2; r: number; n: string }[] = [], lados: Lado[] = [], tap: [P2, P2][] = [];
  for (const c of d.calles) {
    if (['track', 'path', 'footway', 'steps'].includes(c.tipo)) continue;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      // Capitán Godoy: la calzada real mide 9 m y va corrida al sur del eje del mapa (lo mismo que en unir.py).
      const a: P2 = [c.p[k], c.p[k + 2]], b: P2 = [c.p[k + 3], c.p[k + 5]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = /Godoy/.test(c.nombre ?? '') && a[0] <= 95, o = g ? (a[0] < -5 ? -1.8 : a[0] < 40 ? -2.4 : -3.2) : 0, nx = ((b[1] - a[1]) / l) * o, nz = (-(b[0] - a[0]) / l) * o;
      // Fuera de sus aceras, el firme dibujado ocupa además todo el ancho de la calle.
      if (g) calz.push({ a, b, r: c.ancho / 2, n: c.nombre ?? '' });
      calz.push({ a: [a[0] + nx, a[1] + nz], b: [b[0] + nx, b[1] + nz], r: (g ? 9.2 : c.ancho) / 2, n: c.nombre ?? String(c.id) });
    }
  }
  for (const e of d.edificios) {
    if (!e.plantas) continue;
    const n = e.p.length / 2; let s = 0; for (let k = 0; k < n; k++) s += e.p[k * 2] * e.p[((k + 1) % n) * 2 + 1] - e.p[((k + 1) % n) * 2] * e.p[k * 2 + 1];
    for (let k = 0; k < n; k++) { const a: P2 = [e.p[k * 2], e.p[k * 2 + 1]], b: P2 = [e.p[((k + 1) % n) * 2], e.p[((k + 1) % n) * 2 + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = s > 0 ? 1 : -1; if (L > 0.05) lados.push({ a, b, L, n: [((b[1] - a[1]) / L) * g, (-(b[0] - a[0]) / L) * g], ale: (e.h1 ?? 0) + alero(e), vuelo: e.fachada?.vu ?? 0.62 }); }
  }
  for (const p of d.tapias ?? []) for (let k = 0; k + 3 < p.length; k += 2) tap.push([[p[k], p[k + 1]], [p[k + 2], p[k + 3]]]);
  const enAcera = (x: number, z: number, m = 0.15) => [...ACERAS, ...ACERAS_SC].some(({ borde, muro }) => dentro(x, z, [...borde, ...[...muro].reverse()].flat()) && borde.every((a, k) => !k || dist(x, z, borde[k - 1], a) > m));
  /** Metros dentro de la calzada; negativo, fuera. */
  const calzada = (x: number, z: number) => { let m = -9, n = ''; for (const c of calz) { const q = c.r - dist(x, z, c.a, c.b); if (q > m) { m = q; n = c.n; } } return { m: enAcera(x, z) ? -1 : m, n }; };
  const enCasa = (x: number, z: number) => d.edificios.some((e) => !!e.plantas && Math.abs(e.p[0] - x) < 60 && dentro(x, z, e.p));
  const dTapia = (x: number, z: number) => tap.reduce((m, [a, b]) => Math.min(m, dist(x, z, a, b)), 9);
  const dMuro = (x: number, z: number) => lados.reduce((m, l) => Math.min(m, dist(x, z, l.a, l.b)), 9);
  /** Alero más bajo que cubre el punto. */
  const techo = (x: number, z: number, r = 0.1) => lados.reduce((m, l) => (dist(x, z, l.a, l.b) < l.vuelo + r ? Math.min(m, l.ale - 0.35) : m), Infinity);
  const puerta = (x: number, z: number, r = 0.15) => HUECOS.some((h) => { if (!h.puerta) return false; const s = (x - h.x) * h.ux + (z - h.z) * h.uz, v = (x - h.x) * h.nx + (z - h.z) * h.nz; return Math.abs(s) < h.w / 2 + r && v > -0.2 && v < 1.6; });
  /** Fachada libre (no medianera) más próxima. */
  const fachada = (x: number, z: number): Muro | null => {
    let r: Muro | null = null;
    for (const l of lados) { const p = cerca(x, z, l.a, l.b), D = Math.hypot(p[0] - x, p[1] - z); if (r && D >= r.D) continue; if (l.L < 0.5 || enCasa(p[0] + l.n[0] * 0.4, p[1] + l.n[1] * 0.4)) continue; r = { p, n: l.n, D, ale: l.ale, L: l.L, u: [(l.b[0] - l.a[0]) / l.L, (l.b[1] - l.a[1]) / l.L], s: Math.hypot(p[0] - l.a[0], p[1] - l.a[1]) }; }
    return r;
  };
  return { calzada, enCasa, dTapia, dMuro, techo, puerta, fachada, enAcera };
}

export type Sitio = { x: number; z: number; ok: boolean };
const T = new WeakMap<Datos, ReturnType<typeof terreno>>(), OCUPA = new WeakMap<Datos, P2[]>();
export const sitioDe = (d: Datos) => { let t = T.get(d); if (!t) T.set(d, t = terreno(d)); return t; };

/** Pie de un poste, farola o señal de `alto` metros con radio `r`, buscado alrededor de la lectura. */
export function asienta(d: Datos, x: number, z: number, alto: number, r = 0.15, radio = 3): Sitio {
  const t = sitioDe(d), o = OCUPA.get(d) ?? []; OCUPA.set(d, o);
  let b: Sitio & { c: number } = { x, z, ok: false, c: Infinity };
  for (let i = 0; i <= Math.round(radio / 0.15); i++) {
    const R = i * 0.15; if (R > b.c) break;
    for (let k = 0, n = i ? Math.max(12, i * 5) : 1; k < n; k++) {
      const a = (k / n) * Math.PI * 2, u = x + Math.cos(a) * R, v = z + Math.sin(a) * R, q = t.calzada(u, v).m;
      let c = R + Math.max(0, q + 0.1) * 4; if (c >= b.c) continue;
      const w = Math.min(t.dMuro(u, v), t.dTapia(u, v));
      if (w < r + 0.08 || t.enCasa(u, v) || alturaSuelo(d, u, v) + alto > t.techo(u, v, r) || o.some((p) => Math.hypot(p[0] - u, p[1] - v) < 0.5)) continue;
      // Donde no hay acera, el pie se arrima a la pared en vez de quedar suelto en el pavimento.
      if (!t.enAcera(u, v) && q > -2.5 && w < 3) c += Math.max(0, w - 0.7) * 1.5;
      if (c < b.c) b = { x: u, z: v, ok: q < 0.05 || w < 0.7, c };
    }
  }
  if (b.c < Infinity) o.push([b.x, b.z]);
  return b;
}

/** Farol de brazo: punto de la fachada, su normal y la altura, por debajo del alero y sin pisar ventanas ni puertas. */
export function clava(d: Datos, x: number, z: number, alto: number): { x: number; z: number; n: P2; y: number } | null {
  const t = sitioDe(d), w = t.fachada(x, z); if (!w || w.D > 3) return null;
  let b: { x: number; z: number; n: P2; y: number } | null = null, C = Infinity;
  for (let s = 0.25; s <= Math.max(0.25, w.L - 0.25); s += 0.1) {
    const px = w.p[0] + w.u[0] * (s - w.s), pz = w.p[1] + w.u[1] * (s - w.s); if (Math.abs(s - w.s) > 2.5) continue;
    const g = alturaSuelo(d, px + w.n[0] * 0.4, pz + w.n[1] * 0.4), y = Math.min(g + alto, w.ale - 0.45);
    if (y - g < 1.9 || t.enCasa(px + w.n[0] * 0.5, pz + w.n[1] * 0.5)) continue;
    const pisa = HUECOS.some((h) => Math.abs((px - h.x) * h.nx + (pz - h.z) * h.nz) < 0.3 && Math.abs((px - h.x) * h.ux + (pz - h.z) * h.uz) < h.w / 2 + 0.2 && y + 0.15 > h.y0 && y - 0.55 < h.y1);
    const c = Math.abs(s - w.s) + (pisa ? 5 : 0); if (c < C) { C = c; b = { x: px, z: pz, n: w.n, y }; }
  }
  return b;
}

/** Alto y radio de las piezas de `mobiliario` que van de pie en la calle. */
const PIES: Record<string, [number, number]> = { farola_pie: [7, 0.15], farola_pie_muro: [6, 0.15], papelera: [1, 0.25], bolardo: [0.9, 0.12] };
const HECHO = new WeakMap<Datos, Map<number, Sitio>>();
/** Pie corregido de cada pieza de la calle, por su orden en `mobiliario`. Lo piden mobiliario.ts y viario.ts, y los dos reciben lo mismo. */
export function pies(d: Datos) {
  let m = HECHO.get(d); if (m) return m;
  HECHO.set(d, m = new Map());
  // La farola de fundición y los bolardos están en plazas compartidas: se quedan donde se leyeron.
  (d.mobiliario ?? []).forEach((p, i) => { const a = PIES[p.t]; if (a) m!.set(i, (p as { fijo?: number }).fijo || p.t === 'bolardo' || p.c === '#26272a' ? { x: p.x, z: p.z, ok: true } : asienta(d, p.x, p.z, ...a)); });
  return m;
}
/** Todo lo colocado, para la comprobación. */
export const PUESTOS = new Map<string, { t: string; x: number; z: number; y?: number; de: P2; alto: number; r: number }>();
