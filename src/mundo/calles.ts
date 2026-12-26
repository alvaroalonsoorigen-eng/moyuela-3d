import { alturaPartida, alturaTerreno, ladoAlto, pares, parteMuro, type Calle, type Datos } from '../datos';
import { PUEBLO } from '../pueblo';
import { Malla, MAT, matiz, type V3 } from './malla';

export function estiloFirme(c: Calle): { color: string; sobre: number; mat: number } {
  const n = c.nombre ?? '', f = PUEBLO.firmes.find(([r]) => r.test(n));
  if (f) return { ...f[1], mat: MAT[f[1].mat] };
  if (c.firme === 'asphalt' || c.tipo === 'primary' || c.tipo === 'tertiary') return { color: '#6f6d6a', sobre: 0.15, mat: MAT.asfalto };
  if (c.tipo === 'residential' || c.tipo === 'living_street' || c.tipo === 'pedestrian' || c.tipo === 'unclassified') return { color: '#8f8579', sobre: 0.13, mat: MAT.hormigon }; // mismo tono que las calles con nombre: es el mismo hormigón
  if (c.tipo === 'service') return { color: '#91877a', sobre: 0.12, mat: MAT.hormigon };
  return { color: '#bfa780', sobre: 0.09, mat: MAT.tierra };
}

type P2 = [number, number];
type Tramo = { c: number; ax: number; az: number; bx: number; bz: number; r: number };
const ARRIBA: V3 = [0, 1, 0], LEJOS = 1e3;
/** Grupos de firme, por orden de prioridad: donde coinciden dos, el primero corta al segundo. */
const ASFALTO = 0, HORMIGON = 1, TIERRA = 2;
const SOBRE = [0.13, 0.13, 0.05], COLOR = ['#6f6d6a', '#8c8377', '#bfa780'], ARCEN = ['#80766a', '#80766a'];
const grupoDe = (c: Calle) => { const f = estiloFirme(c).mat; return f === MAT.asfalto ? ASFALTO : f === MAT.tierra ? TIERRA : HORMIGON; };

/** Explanadas pavimentadas que se ven en la foto aérea y que ningún eje de calle cubre: la de delante del bar y el pie de la nave 4652608. */
export const RELLENOS = [[27.4, 220, 25.9, 226, 23.2, 233, 21.6, 239, 20.9, 246, 20.9, 252.5, 21.1, 257, 21.5, 263, 22, 268, 22.4, 271.4, 20.5, 271.4, 20, 268, 19.5, 264, 19, 259.5, 18.5, 255, 18.15, 251, 18.1, 247, 18.2, 242.5, 18.6, 239, 19.4, 235.7, 20.5, 232.5, 21.8, 229.7, 21.9, 228.5, 22.5, 226.6, 24.5, 221.2], // cuneta al pie del segundo muro de la travesía
  [-79, 14, -71, 12.5, -60, 21, -50, 31, -55, 39.6, -77, 17.4],
  [255.4, 50.2, 258, 49.4, 259.6, 55, 256.6, 55],
  // rincón ante la puerta verde de 0015021: quedaba un triángulo de tierra más bajo que el umbral
  [0.2, 202, 2.1, 199, 5.9, 201.6, 4.4, 203.2],
  // entrada del portón gris de 4453501: en la foto del Catastro el firme llega hasta la chapa
  [47.5, -101.5, 50.3, -101.2, 53.3, -95.4, 51.6, -92.8, 48, -93],
  // camino junto a la nave de cubierta roja: en la aérea mide de 9 a 11 m de ancho hasta la línea de hierba
  [-42, -202.5, -36.5, -205, -31.5, -198.5, -26.5, -190, -23.5, -182, -31.5, -180, -35.5, -188, -38, -196],
  // cruce de (-234,-112): cuña sin firme entre la calle y la explanada
  [-237, -114.5, -233.5, -115.5, -230.5, -111.5, -231, -108.5, -234, -110.6],
  // calleja pavimentada entre la carretera y la calle de 0025003 (parcela de calle A109007 del Catastro): no estaba en el mapa de calles
  [-55, 39.4, -47, 41, -48.3, 46, -48.6, 56, -46.8, 66, -44.8, 76, -42.3, 87.5, -47.4, 87.5, -49.5, 76, -51.5, 66, -53, 55, -53.6, 45],
  // cuña pavimentada en la esquina de la nave blanca, enfrente de esa calleja
  [-46, 90, -38.8, 91.8, -39.8, 95.8, -41.4, 98.6, -44, 94.6, -45.6, 91.6],
  // Calle alta, final sur: el firme llega al pretil del muro de la A-2306; quedaba una lengua de tierra en sierra
  [35.87, 202.73, 30.87, 212.4, 27.47, 219.2, 27.3, 219.6, 24.5, 218.2, 27.9, 211.2, 33.2, 201.3],
  // explanada ante la portada de San Clemente (la misma de detalles.ts): el arcén de la calle asomaba en medio como una raya clara
  [-190.6, -160.2, -179.6, -171.2, -176.6, -168.4, -172.4, -160.2, -172.8, -156.4, -181, -157.6, -190, -161.6]];

/** Distancia con signo al borde de cada firme (negativa dentro). Un solo campo por grupo: los encuentros se funden solos. */
function campos(d: Datos) {
  const C = 8, ALC = 6, rej = new Map<string, Tramo[]>(), pol = new Map<string, { g: number; p: P2[] }[]>(), grupos = d.calles.map(grupoDe);
  const mete = <T>(m: Map<string, T[]>, x0: number, z0: number, x1: number, z1: number, v: T) => { for (let i = Math.floor((x0 - ALC) / C); i <= Math.floor((x1 + ALC) / C); i++) for (let j = Math.floor((z0 - ALC) / C); j <= Math.floor((z1 + ALC) / C); j++) { const q = i + ',' + j; (m.get(q) ?? m.set(q, []).get(q)!).push(v); } };
  d.calles.forEach((c, n) => { const r = c.ancho / 2; for (let k = 0; k + 3 < c.p.length; k += 3) { const t = { c: n, ax: c.p[k], az: c.p[k + 2], bx: c.p[k + 3], bz: c.p[k + 5], r }; mete(rej, Math.min(t.ax, t.bx) - r, Math.min(t.az, t.bz) - r, Math.max(t.ax, t.bx) + r, Math.max(t.az, t.bz) + r, t); } });
  const porId = new Map(d.calles.map((c) => [c.id, c]));
  for (const q of d.franjas ?? []) { const c = porId.get(q.c); if (!c) continue; const p = pares(q.p) as P2[], g = grupoDe(c) === TIERRA ? TIERRA : HORMIGON; mete(pol, Math.min(...p.map((v) => v[0])), Math.min(...p.map((v) => v[1])), Math.max(...p.map((v) => v[0])), Math.max(...p.map((v) => v[1])), { g, p }); }
  for (const q of RELLENOS) { const p = pares(q) as P2[]; mete(pol, Math.min(...p.map((v) => v[0])), Math.min(...p.map((v) => v[1])), Math.max(...p.map((v) => v[0])), Math.max(...p.map((v) => v[1])), { g: HORMIGON, p }); }
  const seg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => { const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(ax + ex * t - x, az + ez * t - z); };
  const muros = new Map<string, [number, number, number, number][]>();
  for (const e of d.edificios) if (e.plantas) for (let k = 0, n = e.p.length; k < n; k += 2) { const w: [number, number, number, number] = [e.p[k], e.p[k + 1], e.p[(k + 2) % n], e.p[(k + 3) % n]]; mete(muros, Math.min(w[0], w[2]) + ALC - 2, Math.min(w[1], w[3]) + ALC - 2, Math.max(w[0], w[2]) - ALC + 2, Math.max(w[1], w[3]) - ALC + 2, w); }
  const cercas = new Map<string, [number, number, number, number][]>();
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) { const w: [number, number, number, number] = [t[k], t[k + 1], t[k + 2], t[k + 3]]; mete(cercas, Math.min(w[0], w[2]) + ALC - 2, Math.min(w[1], w[3]) + ALC - 2, Math.max(w[0], w[2]) - ALC + 2, Math.max(w[1], w[3]) - ALC + 2, w); }
  /** Rendija de tierra que queda entre firme y fachada o tapia: por debajo de este ancho se pavimenta (era una zanja al pie de la pared). */
  const RENDIJA = 1.9;
  const corta = (ax: number, az: number, bx: number, bz: number, w: number[]) => { const o = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, w[0], w[1]) > 0 !== o(ax, az, bx, bz, w[2], w[3]) > 0 && o(w[0], w[1], w[2], w[3], ax, az) > 0 !== o(w[0], w[1], w[2], w[3], bx, bz) > 0; };
  /** Borde de cada calle por separado. */
  const porCalle = (x: number, z: number) => { const m = new Map<number, number>(); for (const t of rej.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? []) { const v = seg(x, z, t.ax, t.az, t.bx, t.bz) - t.r; if (v < (m.get(t.c) ?? LEJOS)) m.set(t.c, v); } return m; };
  const K = 1.1, funde = (a: number, b: number) => { const h = Math.max(K - Math.abs(a - b), 0) / K; return Math.min(a, b) - (h * h * K) / 4; };
  const onda = (x: number, z: number) => 0.1 * Math.sin(x * 0.62 + 1.4 * Math.sin(z * 0.31)) + 0.05 * Math.sin(z * 0.83 + x * 0.4);
  const base = (x: number, z: number): [number, number, number] => {
    const s: [number, number, number] = [LEJOS, LEJOS, LEJOS];
    for (const [n, v] of porCalle(x, z)) s[grupos[n]] = funde(s[grupos[n]], v);
    // Las franjas se inflan un poco: así no queda rendija entre trozos vecinos.
    for (const q of pol.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? []) { let D = LEJOS, den = false; for (let a = 0, b = q.p.length - 1; a < q.p.length; b = a++) { const [xa, za] = q.p[a], [xb, zb] = q.p[b]; D = Math.min(D, seg(x, z, xa, za, xb, zb)); if (za > z !== zb > z && x < ((xb - xa) * (z - za)) / (zb - za) + xa) den = !den; } s[q.g] = funde(s[q.g], (den ? -D : D) - 0.18); }
    return s;
  };
  const S0 = (x: number, z: number): [number, number, number] => {
    const s = base(x, z), b = Math.min(s[0], s[1]);
    if (b > -0.3 && b < RENDIJA) {
      const q = Math.floor(x / C) + ',' + Math.floor(z / C); let D = 2; for (const w of muros.get(q) ?? []) D = Math.min(D, seg(x, z, ...w));
      // Contra una tapia solo se rellena el lado de la calle: el huerto de detrás se queda como está.
      const l = (cercas.get(q) ?? []).filter((w) => seg(x, z, ...w) < Math.min(D, RENDIJA - b));
      if (l.length) { const e = 0.3, B = (u: number, v: number) => { const f = base(u, v); return Math.min(f[0], f[1]); }, gx = B(x + e, z) - B(x - e, z), gz = B(x, z + e) - B(x, z - e), n = Math.hypot(gx, gz) || 1, h = Math.max(0, b) + 0.1; if (!l.some((w) => corta(x, z, x - (gx / n) * h, z - (gz / n) * h, w))) for (const w of l) D = Math.min(D, seg(x, z, ...w)); }
      const g = s[0] < s[1] ? 0 : 1; s[g] = Math.min(s[g], Math.max(b + D - RENDIJA, b - RENDIJA)); // la rendija toma el firme de al lado: hormigón junto a asfalto salía a retales
    }
    return s;
  };
  // Un agujero de menos de metro y medio rodeado de firme no es un alcorque: era una estrella de tierra suelta. Se rellena.
  const OCHO = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k * Math.PI) / 4) * 0.9, Math.sin((k * Math.PI) / 4) * 0.9]);
  const S = (x: number, z: number): [number, number, number] => {
    const s = S0(x, z), b = Math.min(s[0], s[1]);
    if (b > -0.1 && b < 0.9) { let q = -LEJOS; for (const [i, j] of OCHO) { const v = S0(x + i, z + j); q = Math.max(q, Math.min(v[0], v[1])); if (q > 0.3) break; } const g = s[0] < s[1] ? 0 : 1; s[g] = Math.min(s[g], q); }
    // Lo mismo con una lengua de tierra estrecha entre dos firmes: quedaba un pico claro en medio de la calle.
    if (b > 0 && b < 1.1) for (let k = 0; k < 4; k++) { const [i, j] = OCHO[k], u = S0(x + i * 1.25, z + j * 1.25), v = S0(x - i * 1.25, z - j * 1.25); s[1] = Math.min(s[1], Math.max(Math.min(u[0], u[1]), Math.min(v[0], v[1])) + 0.05); }
    const o = onda(x, z); s[1] += o; s[2] += o * 1.8;
    return s;
  };
  // El campo da saltos junto a tapias, franjas y rellenos, y el borde salía en sierra. Se promedia en una malla de medio metro cerca del borde: el canto queda en una curva seguida.
  const G = 0.5, TOPE = 1.6, nudo = new Map<string, number[]>(), suave = new Map<string, number[]>(), PESO = [0.061, 0.245, 0.388, 0.245, 0.061];
  const bruto = (i: number, j: number) => { const k = i + ',' + j; let v = nudo.get(k); if (!v) nudo.set(k, v = S(i * G, j * G).map((u) => Math.max(-TOPE, Math.min(TOPE, u)))); return v; };
  const medio = (i: number, j: number) => { const k = i + ',' + j; let v = suave.get(k); if (!v) { v = [0, 0, 0]; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const u = bruto(i + a, j + b), w = PESO[a + 2] * PESO[b + 2]; for (let g = 0; g < 3; g++) v[g] += u[g] * w; } suave.set(k, v); } return v; };
  const Suave = (x: number, z: number): [number, number, number] => {
    const s = S(x, z); if (s.every((v) => Math.abs(v) > 3)) return s;
    const i = Math.floor(x / G), j = Math.floor(z / G), u = x / G - i, w = z / G - j, a = medio(i, j), b = medio(i + 1, j), c = medio(i, j + 1), e = medio(i + 1, j + 1);
    return s.map((v, g) => { if (Math.abs(v) > 3) return v; const h = (a[g] * (1 - u) + b[g] * u) * (1 - w) + (c[g] * (1 - u) + e[g] * u) * w; return Math.abs(h) < 1.2 ? h : v; }) as [number, number, number];
  };
  return { S: Suave, porCalle, grupos };
}

export function mallaCalles(d: Datos): Malla {
  const m = new Malla(), { S, porCalle, grupos } = campos(d), mats = [MAT.asfalto, MAT.hormigon, MAT.tierra];
  // Siempre el terreno desnudo: el piso de una casa no es calle y levantaba el firme junto a la fachada.
  const y = (x: number, z: number) => alturaTerreno(d, x, z);
  // El detalle va hasta 40 m más allá del casco (sin contar las naves sueltas); de ahí en adelante, cintas.
  const orden = (k: number) => d.edificios.map((e) => e.p[k]).sort((a, b) => a - b), corte = (l: number[], f: number) => l[Math.floor((l.length - 1) * f)], xs = orden(0), zs = orden(1), B = [corte(xs, 0.03), corte(zs, 0.03), corte(xs, 0.97), corte(zs, 0.97)];
  const lejania = (x: number, z: number) => Math.hypot(Math.max(0, B[0] - x, x - B[2]), Math.max(0, B[1] - z, z - B[3]));
  const CERCA = 40, HOJA = 1.3;
  // Dentro de la rejilla fina todo va en lámina: una cinta plana se metía bajo los triángulos del terreno y asomaban picos de tierra en la carretera.
  const cf = d.casco, enCasco = (x: number, z: number) => x > cf.x0 + 12 && x < cf.x0 + (cf.nx - 1) * cf.paso - 12 && z > cf.z0 + 12 && z < cf.z0 + (cf.nz - 1) * cf.paso - 12;

  // ---- Firme del pueblo: una sola lámina sin solapes, partida por los mismos triángulos que el terreno ----
  const memo = new Map<string, [number, number, number]>();
  const s = (p: P2) => { const k = p[0] + ',' + p[1]; let v = memo.get(k); if (!v) memo.set(k, v = S(p[0], p[1])); return v; };
  const alza = (p: P2, g: number, mas = 0): V3 => [p[0], y(p[0], p[1]) + SOBRE[g] + mas, p[1]];
  const normal = (p: P2, g: number): P2 => { const e = 0.7, gx = S(p[0] + e, p[1])[g] - S(p[0] - e, p[1])[g], gz = S(p[0], p[1] + e)[g] - S(p[0], p[1] - e)[g], l = Math.hypot(gx, gz) || 1; return [gx / l, gz / l]; };
  const arcen = (a: P2, b: P2, g: number) => {
    // ladera abajo el arcén se tiende y toma el tono de la tierra: corto y oscuro parecía un escalón
    const q = [a, b].map((p) => { const n = normal(p, g), cae = Math.min(0.8, Math.max(0, (y(p[0] - n[0] * 0.6, p[1] - n[1] * 0.6) - y(p[0] + n[0] * 1.2, p[1] + n[1] * 1.2)) / 1.8)), w = 0.4 + 0.05 * Math.sin(p[0] * 0.7 + p[1] * 0.5) + cae * 0.6, x = p[0] + n[0] * w, z = p[1] + n[1] * w; return { p: alza(p, g), pie: [x, y(x, z) - 0.03, z] as V3 }; });
    if (salto && junto(a) && new Set([a, b, ...q.map((e): P2 => [e.pie[0], e.pie[2]])].map((e) => ladoAlto(salto.p, e[0], e[1]))).size > 1) return; // el arcén no cruza el muro de contención
    m.con(MAT.tierra, () => m.quad(q[0].p, q[1].p, q[1].pie, q[0].pie, ARCEN[g], ARRIBA));
  };
  type Pt = { p: P2; s: [number, number, number] };
  /** Recorta un polígono por el campo `g`: `signo` 1 se queda dentro del firme y -1 fuera. */
  const recorta = (l: Pt[], g: number, signo: number) => { const o: Pt[] = []; l.forEach((a, k) => { const b = l[(k + 1) % l.length], u = a.s[g] * signo, v = b.s[g] * signo; if (u <= 0) o.push(a); if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const t = u / (u - v), mz = (f: number, h: number) => f + (h - f) * t, q: [number, number, number] = [mz(a.s[0], b.s[0]), mz(a.s[1], b.s[1]), mz(a.s[2], b.s[2])]; q[g] = 0; o.push({ p: [mz(a.p[0], b.p[0]), mz(a.p[1], b.p[1])], s: q }); } }); return o; };
  // Luz continua: con la normal de cada triángulo, los quiebros del terreno (uno cada 5 m) parecían paños de pavimento superpuestos.
  const luz = (p: P2): V3 => { const e = 2.5; return [(y(p[0] - e, p[1]) - y(p[0] + e, p[1])) / (2 * e), 1, (y(p[0], p[1] - e) - y(p[0], p[1] + e)) / (2 * e)]; };
  const salto = d.casco.salto, junto = (p: P2) => !!salto && p[0] > salto.b.x0 && p[0] < salto.b.x1 && p[1] > salto.b.z0 && p[1] < salto.b.z1;
  const pinta = (a: P2, b: P2, c: P2, g: number) => {
    if (!salto || !junto(a)) { lamina(a, b, c, g); return; }
    // Junto al muro de contención el firme se corta en su línea: arriba la calle y abajo la carretera, sin telón entre las dos.
    for (const l of parteMuro(d, [a, b, c])) {
      const gx = l.reduce((o, q) => o + q[0], 0) / l.length, gz = l.reduce((o, q) => o + q[1], 0) / l.length, alto = ladoAlto(salto.p, gx, gz), h = (x: number, z: number) => alturaPartida(d.casco, salto, x, z, alto), e = 1.2;
      const v = (q: P2): V3 => [q[0], h(q[0] + (gx - q[0]) * 1e-4, q[1] + (gz - q[1]) * 1e-4) + SOBRE[g], q[1]], n = (q: P2): V3 => [(h(q[0] - e, q[1]) - h(q[0] + e, q[1])) / (2 * e), 1, (h(q[0], q[1] - e) - h(q[0], q[1] + e)) / (2 * e)];
      m.con(mats[g], () => { for (let k = 1; k + 1 < l.length; k++) m.triS(v(l[0]), v(l[k]), v(l[k + 1]), n(l[0]), n(l[k]), n(l[k + 1]), COLOR[g]); });
    }
  };
  const lamina = (a: P2, b: P2, c: P2, g: number) => m.con(mats[g], () => m.triS(alza(a, g), alza(b, g), alza(c, g), luz(a), luz(b), luz(c), COLOR[g]));
  const parte = (a: P2, b: P2, c: P2, L: number) => {
    const ce: P2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], R = L * 0.95, v = s(ce); // `a` es el ángulo recto; el centro de la hipotenusa equidista de los tres
    let g = 0; while (g < 3 && v[g] > R) g++;
    if (g === 3) return;
    if (v[g] < -R) { pinta(a, b, c, g); return; }
    const ab: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ac: P2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    // Se deja de partir en cuanto el borde ya es recto dentro del triángulo: así un tramo recto cuesta pocos triángulos.
    const va = s(a), vb = s(b), vc = s(c), vab = s(ab), vac = s(ac), recto = (h: number) => Math.abs(v[h]) > R || (Math.abs((va[h] + vb[h]) / 2 - vab[h]) < 0.09 && Math.abs((va[h] + vc[h]) / 2 - vac[h]) < 0.09 && Math.abs((vb[h] + vc[h]) / 2 - v[h]) < 0.09);
    if (L > HOJA && !(recto(0) && recto(1) && recto(2))) { parte(a, ab, ac, L / 2); parte(ab, b, ce, L / 2); parte(ac, ce, c, L / 2); parte(ce, ac, ab, L / 2); return; }
    let resto: Pt[] = [a, b, c].map((p) => ({ p, s: s(p) }));
    for (let q = 0; q < 3 && resto.length > 2; q++) {
      const l = recorta(resto, q, 1);
      for (let k = 1; k + 1 < l.length; k++) pinta(l[0].p, l[k].p, l[k + 1].p, q);
      // Canto y arcén solo donde el firme acaba en tierra, no contra otro firme.
      l.forEach((e, k) => { const f = l[(k + 1) % l.length]; if (l.length < 3 || e.s[q] !== 0 || f.s[q] !== 0 || Math.hypot(e.p[0] - f.p[0], e.p[1] - f.p[1]) < 0.02) return; if (q === TIERRA || [ASFALTO, HORMIGON].some((h) => h !== q && e.s[h] < 0.3 && f.s[h] < 0.3)) return; arcen(e.p, f.p, q); });
      resto = recorta(resto, q, -1);
    }
  };
  const PASO = d.casco.paso, celdas = new Set<string>();
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) { const [ax, , az, bx, , bz] = c.p.slice(k, k + 6), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)), r = c.ancho / 2 + 5; for (let t = 0; t <= n; t++) { const x = ax + ((bx - ax) * t) / n, z = az + ((bz - az) * t) / n; if (lejania(x, z) > CERCA && !enCasco(x, z)) continue; for (let i = Math.floor((x - r) / PASO); i <= Math.floor((x + r) / PASO); i++) for (let j = Math.floor((z - r) / PASO); j <= Math.floor((z + r) / PASO); j++) celdas.add(i + ',' + j); } }
  for (const q of d.franjas ?? []) for (let k = 0; k < q.p.length; k += 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) celdas.add((Math.floor(q.p[k] / PASO) + i) + ',' + (Math.floor(q.p[k + 1] / PASO) + j));
  for (const q of RELLENOS) { const X = q.filter((_, k) => !(k % 2)), Z = q.filter((_, k) => k % 2); for (let i = Math.floor(Math.min(...X) / PASO); i <= Math.floor(Math.max(...X) / PASO); i++) for (let j = Math.floor(Math.min(...Z) / PASO); j <= Math.floor(Math.max(...Z) / PASO); j++) celdas.add(i + ',' + j); }
  for (const k of celdas) { const [i, j] = k.split(',').map(Number), x0 = i * PASO, z0 = j * PASO, x1 = x0 + PASO, z1 = z0 + PASO; parte([x0, z0], [x1, z0], [x0, z1], PASO); parte([x1, z1], [x0, z1], [x1, z0], PASO); }

  // ---- Lejos del pueblo basta una cinta ----
  const muestra = (c: Calle, paso: number) => { const o: P2[] = []; for (let k = 0; k + 3 < c.p.length; k += 3) { const [ax, , az, bx, , bz] = c.p.slice(k, k + 6), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / paso)); for (let t = 0; t < n; t++) o.push([ax + ((bx - ax) * t) / n, az + ((bz - az) * t) / n]); } const u = c.p.length; if (u >= 3) o.push([c.p[u - 3], c.p[u - 1]]); return o; };
  // En el canto de la rejilla el primer trozo de cinta de un camino de tierra quedaba como una plancha suelta de otro tono: allí ya lo pinta la foto aérea.
  const borde = (p: P2) => p[0] > cf.x0 - 2 && p[0] < cf.x0 + (cf.nx - 1) * cf.paso + 2 && p[1] > cf.z0 - 2 && p[1] < cf.z0 + (cf.nz - 1) * cf.paso + 2;
  d.calles.forEach((c, n) => {
    const l = muestra(c, 4), g = grupos[n], w = c.ancho / 2;
    // Donde ya está la lámina del pueblo no se monta otra capa: la cinta sobresalía hasta 11 cm. En el tramo de empalme se mete por debajo.
    const hay = l.map((p) => [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]].every(([a, b]) => celdas.has(Math.floor((p[0] + a) / PASO) + ',' + Math.floor((p[1] + b) / PASO))));
    const fila = l.map((p, k) => { const a = l[Math.max(0, k - 1)], b = l[Math.min(l.length - 1, k + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-1, 0, 1].map((f) => alza([p[0] - ((b[1] - a[1]) / q) * w * f, p[1] + ((b[0] - a[0]) / q) * w * f], g, hay[k] ? -0.14 : 0)); });
    m.con(mats[g], () => { for (let k = 0; k + 1 < l.length; k++) if (!(hay[k] && hay[k + 1]) && !(g === TIERRA && (hay[k] || hay[k + 1] || borde(l[k]) || borde(l[k + 1]))) && (lejania(...l[k]) > CERCA - 4 || lejania(...l[k + 1]) > CERCA - 4)) for (const f of [0, 1]) m.quad(fila[k][f], fila[k][f + 1], fila[k + 1][f + 1], fila[k + 1][f], matiz(COLOR[g], 0.5, 0.02), ARRIBA); });
  });

  // ---- Juntas y líneas: se parten por los triángulos del terreno para ir siempre pegadas al firme ----
  const tira = (a: P2, b: P2, w: number, color: string, alto: number, g: number, na?: P2, nb?: P2) => {
    const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez); if (L < 0.02) return;
    const T = [0, 1], u0: P2 = [-ez / L, ex / L], A = na ?? u0, Z = nb ?? u0; // con la normal compartida entre tramos la raya no se corta en las curvas
    for (const [v0, dv] of [[a[0], ex], [a[1], ez], [a[0] + a[1], ex + ez]]) if (Math.abs(dv) > 1e-6) for (let q = Math.ceil(Math.min(v0, v0 + dv) / PASO); q * PASO < Math.max(v0, v0 + dv); q++) { const t = (q * PASO - v0) / dv; if (t > 1e-4 && t < 1 - 1e-4) T.push(t); }
    T.sort((u, v) => u - v);
    const p = (t: number, f: number) => alza([a[0] + ex * t + (A[0] + (Z[0] - A[0]) * t) * w * 0.5 * f, a[1] + ez * t + (A[1] + (Z[1] - A[1]) * t) * w * 0.5 * f], g, alto);
    m.con(MAT.liso, () => { for (let k = 0; k + 1 < T.length; k++) if (T[k + 1] - T[k] > 1e-4) m.quad(p(T[k], -1), p(T[k], 1), p(T[k + 1], 1), p(T[k + 1], -1), color, ARRIBA); });
  };
  const mia = (n: number, x: number, z: number, hueco = 0.35) => { const q = porCalle(x, z), v = q.get(n) ?? LEJOS; if (v > 0.02) return false; for (const [o, w] of q) if (o !== n && grupos[o] <= grupos[n] && w < hueco) return false; return true; };
  const carreteras = d.calles.filter((c) => c.tipo === 'primary' || c.tipo === 'tertiary'), cruces: [number, number, number, number, boolean][] = [];
  // Una carretera partida en tramos sigue siendo la misma: donde solo se juntan dos cabos no hay cruce, y la raya pasa entera por la unión.
  const cabos = (x: number, z: number) => carreteras.flatMap((o) => [0, o.p.length - 3].filter((k) => Math.hypot(o.p[k] - x, o.p[k + 2] - z) < 0.6).map((k) => ({ o, k })));
  const sigue = (x: number, z: number) => { const v = cabos(x, z); return v.length === 2 && v[0].o !== v[1].o && !carreteras.some((o) => v.every((w) => w.o !== o) && cercaDe(o, x, z, o.ancho / 2 + 3)); };
  const sale = (o: Calle, k: number): P2 => { const j = k ? k - 3 : 3, x = o.p[j] - o.p[k], z = o.p[j + 2] - o.p[k + 2], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  for (const c of carreteras) for (const k of [0, c.p.length - 3]) { const x = c.p[k], z = c.p[k + 2]; if (!sigue(x, z) && carreteras.some((o) => o !== c && cercaDe(o, x, z, o.ancho / 2 + 3))) { const v = sale(c, k); cruces.push([x, z, v[0], v[1], cabos(x, z).some(({ o, k: q }) => { const w = sale(o, q); return o !== c && v[0] * w[0] + v[1] * w[1] < -0.85; })]); } }
  const vuelta = (p: number[]) => { const o: number[] = []; for (let k = p.length - 3; k >= 0; k -= 3) o.push(p[k], p[k + 1], p[k + 2]); return o; }, unidas = new Set<Calle>();
  /** Carretera sin nombre con todos sus tramos seguidos; nada si ya entró en otra. */
  const entera = (c: Calle): Calle | null => {
    if (unidas.has(c)) return null; unidas.add(c); let p = [...c.p];
    for (let lado = 0; lado < 2; lado++) { p = vuelta(p); for (;;) { const x = p[p.length - 3], z = p[p.length - 1]; if (!sigue(x, z)) break; const w = cabos(x, z).find((v) => !unidas.has(v.o) && !v.o.nombre && v.o.ancho === c.ancho); if (!w) break; unidas.add(w.o); p = [...p, ...(w.k ? vuelta(w.o.p) : w.o.p).slice(3)]; } }
    return { ...c, p };
  };
  d.calles.forEach((c, n) => {
    const semi = c.ancho / 2;
    if (grupos[n] === HORMIGON && c.tipo !== 'service') {
      // Juntas de retracción del hormigón, enteras o ninguna: un trozo suelto parece una raya.
      const J = '#6d675d', l = muestra(c, 1), ok = l.map((p) => mia(n, p[0], p[1]));
      for (let k = 0; k + 1 < l.length;) { if (!ok[k]) { k++; continue; } let e = k; while (e + 1 < l.length && ok[e + 1]) e++; if (e - k >= 14) for (let q = k; q < e; q++) tira(l[q], l[q + 1], 0.024, J, 0.004, HORMIGON); k = e + 1; }
      for (let k = 5; k + 1 < l.length; k += 5) { const a = l[k - 1], b = l[k + 1], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / q, nz = (b[0] - a[0]) / q, R = semi - 0.25, f = (t: number): P2 => [l[k][0] + nx * t, l[k][1] + nz * t]; if ([-1, -0.5, 0, 0.5, 1].every((t) => mia(n, ...f(t * R)))) tira(f(-R), f(R), 0.024, J, 0.004, HORMIGON); }
    }
    // Dentro del pueblo la carretera no lleva líneas pintadas (comprobado en Street View).
    const via = (c.tipo === 'primary' || c.tipo === 'tertiary') && !c.nombre ? entera(c) : null;
    if (via) {
      const l = muestra(via, 2.5), acum = [0]; for (let k = 1; k < l.length; k++) acum.push(acum[k - 1] + Math.hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1]));
      const nor = (k: number): P2 => { const a = l[Math.max(0, k - 1)], b = l[Math.min(l.length - 1, k + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / q, (b[0] - a[0]) / q]; };
      const libre = l.map(([x, z]) => cruces.every(([a, b]) => Math.hypot(x - a, z - b) > c.ancho + 4));
      // La línea del borde solo se abre por el lado por el que entra la otra carretera; por el de enfrente sigue (foto aérea).
      const abierto = (k: number, o: number) => { const n = nor(k), g = Math.sign(o); return !cruces.some(([a, b, u, v, recta]) => !recta && Math.hypot(l[k][0] - a, l[k][1] - b) <= c.ancho + 4 && (u * n[0] + v * n[1]) * g > -0.25); };
      const en = (t: number): P2 => { let k = 0; while (k + 2 < l.length && acum[k + 1] < t) k++; const e = (t - acum[k]) / (acum[k + 1] - acum[k] || 1); return [l[k][0] + (l[k + 1][0] - l[k][0]) * e, l[k][1] + (l[k + 1][1] - l[k][1]) * e]; };
      for (let k = 0; k + 1 < l.length; k++) for (const o of [semi - 0.35, 0.35 - semi]) if (abierto(k, o) && abierto(k + 1, o)) { const a = nor(k), b = nor(k + 1); tira([l[k][0] + a[0] * o, l[k][1] + a[1] * o], [l[k + 1][0] + b[0] * o, l[k + 1][1] + b[1] * o], 0.12, '#d5d2c8', 0.012, ASFALTO, a, b); }
      // Los trazos van enteros: si un cruce corta uno, no se pinta el trozo que sobra.
      for (let t = 0, k = 0; t + 3.5 < acum[acum.length - 1]; t += 7.5) { while (k + 1 < l.length && acum[k + 1] < t) k++; let q = k, bien = true; while (q < l.length && acum[q] < t + 3.5 + 2.5) { if (!libre[q]) bien = false; q++; } if (!bien) continue; tira(en(t), en(t + 3.5), 0.12, '#d5d2c8', 0.012, ASFALTO); }
    }
  });
  return m;
}

function cercaDe(c: Calle, x: number, z: number, r: number) {
  for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5];
    const l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
    if (Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) < r) return true;
  }
  return false;
}
