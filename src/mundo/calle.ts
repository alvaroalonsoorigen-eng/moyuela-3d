/** Lo que cuelga de las fachadas y lo que hay a pie de calle: cables grapados, farolas de pared, placas, contenedores y señales sueltas.
 *  Cada pieza se vio en una foto del Catastro (2015) o en Street View (enero de 2025); `ref` dice en cuál. Se dibuja al cocer, con los huecos ya abiertos. */
import type { Datos } from '../datos';
import type { Piezas, P2 } from './detalles';
import type { Segmento } from './edificios';
import { MAT, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import { poste } from './piezas';
import { HUECOS } from './bordes';
import { PUESTOS, sitioDe } from './asiento';
import C from './calle.json';

const CABLE = '#1d1d1f', FORJA = '#26272a', GRIS = '#9aa0a4', AZUL = '#1f56a8', ROJO = '#c2262d', BLANCO = '#f2f1ec', TINTA = '#2b3f6b';
type N = number[];

/** Farola de brazo recto: tubo gris que sube un poco y luminaria plana en la punta. Es la de casi todo el casco. */
export function brazoFarola(m: Malla, P: Pared, y: number) {
  m.con(MAT.metal, () => {
      P.caja(m, -0.05, 0.05, y - 0.32, y - 0.02, 0, 0.03, GRIS); const e = (s: number, h: number, v: number) => P.en(s, h, v), r = 0.022, A = y - 0.17, B = y + 0.05;
      m.quad(e(-r, A + r, 0), e(r, A + r, 0), e(r, B + r, 0.95), e(-r, B + r, 0.95), GRIS, [0, 1, 0]); m.quad(e(-r, A - r, 0), e(r, A - r, 0), e(r, B - r, 0.95), e(-r, B - r, 0.95), GRIS, [0, -1, 0]);
      for (const s of [-r, r]) m.quad(e(s, A - r, 0), e(s, B - r, 0.95), e(s, B + r, 0.95), e(s, A + r, 0), GRIS, [P.ux * Math.sign(s), 0, P.uz * Math.sign(s)]);
      P.caja(m, -0.11, 0.11, B - 0.03, B + 0.07, 0.9, 1.42, '#aeb3b6'); P.caja(m, -0.085, 0.085, B - 0.05, B - 0.03, 0.96, 1.38, '#f3ecd2');
  });
}

export function mallaCalle(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[], K: Piezas) {
  const T = sitioDe(d), { hacia, texto, disco, poli, palo, caja } = K;
  const mira = (x: number, z: number, n: N) => hacia(x, z, [x + n[0], z + n[1]]);

  // ---- cables grapados a la fachada ----
  type Tramo = { a: P2; b: P2; n: P2; L: number; lo: number; hi: number; y: [number, number]; t: string; u: P2; ale: number };
  const tramos: Tramo[] = []; let sin = 0;
  for (const [ax, az, bx, bz, t] of C.mazos as [number, number, number, number, string][]) {
    const L = Math.hypot(bx - ax, bz - az), u: P2 = [(bx - ax) / L, (bz - az) / L], n: P2 = [-u[1], u[0]], mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const w = T.fachada(mx + n[0] * 0.05, mz + n[1] * 0.05); if (!w || w.D > 0.4) { sin++; continue; }
    // Franjas prohibidas por los huecos de la fachada; el mazo va por el tramo libre más cercano a su altura natural.
    const H = HUECOS.filter((h) => { const v = (h.x - ax) * n[0] + (h.z - az) * n[1], q = (h.x - ax) * u[0] + (h.z - az) * u[1]; return Math.abs(v) < 0.7 && h.nx * n[0] + h.nz * n[1] > 0.7 && q > -h.w / 2 && q < L + h.w / 2; });
    const gs = [0, 0.5, 1].map((k) => suelo(ax + (bx - ax) * k + n[0] * 0.5, az + (bz - az) * k + n[1] * 0.5)), g0 = Math.min(...gs), g1 = Math.max(...gs), techo = w.ale - 0.62;
    const altas = H.filter((h) => h.y0 - g0 >= 1.9).map((h) => h.y0), piso = Math.min(Infinity, ...altas), dos = Math.min(Infinity, ...altas.filter((v) => v >= piso + 1.5));
    const suelo0 = g1 + (t === 'M' ? 2.35 : 3.4), quiere = Math.min(techo, t === 'M' ? Math.min(piso - 0.32, piso === Infinity ? g0 + 3.6 : Infinity) : dos - 0.45);
    const veda = H.map((h) => [h.y0 - 0.2, h.y1 + 0.16]).sort((a, b) => a[0] - b[0]), libres: [number, number][] = []; let y0 = suelo0;
    for (const [a, b] of veda) { if (a > y0) libres.push([y0, Math.min(a, techo)]); y0 = Math.max(y0, b); } if (techo > y0) libres.push([y0, techo]);
    const cerca = (r: [number, number]) => Math.min(r[1], Math.max(r[0], quiere)), sitio = libres.filter((r) => r[1] - r[0] > 0.05).sort((a, b) => Math.abs(cerca(a) - quiere) - Math.abs(cerca(b) - quiere))[0];
    if (!sitio || Math.abs(cerca(sitio) - quiere) > 1.2) { sin++; continue; }
    const [lo, hi] = sitio, y = cerca(sitio);
    tramos.push({ a: [ax, az], b: [bx, bz], n, L, lo, hi, y: [y, y], t, u, ale: w.ale });
  }
  // Cada cabo acaba en algo: la casa vecina con cable, la esquina o una subida pegada a la pared hasta el alero. Si no hay dónde, el tramo se recorta y, en último caso, se quita.
  type Cabo = { q: Tramo; k: 0 | 1 } | 'esquina' | { s: number; ale: number };
  const punto = (p: Tramo, k: 0 | 1) => (k ? p.b : p.a), libreEn = (p: Tramo, s: number, y0: number, y1: number) => { const x = p.a[0] + p.u[0] * s, z = p.a[1] + p.u[1] * s; return !HUECOS.some((h) => Math.abs((h.x - x) * p.n[0] + (h.z - z) * p.n[1]) < 0.7 && Math.abs((h.x - x) * p.u[0] + (h.z - z) * p.u[1]) < h.w / 2 + 0.14 && h.y1 > y0 && h.y0 < y1); };
  const vecino = (p: Tramo, k: 0 | 1, V: Tramo[]) => { let r: { q: Tramo; k: 0 | 1 } | null = null, D = Infinity; for (const q of V) { if (q === p) continue; const o = (1 - k) as 0 | 1, e = punto(p, k), f = punto(q, o), l = Math.hypot(e[0] - f[0], e[1] - f[1]) + (q.t === p.t ? 0 : 0.3); if (l < 1 && l < D) { D = l; r = { q, k: o }; } } return r; };
  const sigueMuro = (p: Tramo, k: 0 | 1) => { const e = punto(p, k), g = k ? 1 : -1, w = T.fachada(e[0] + p.u[0] * 0.5 * g + p.n[0] * 0.05, e[1] + p.u[1] * 0.5 * g + p.n[1] * 0.05); return !!w && w.D < 0.2 && w.n[0] * p.n[0] + w.n[1] * p.n[1] > 0.9 && w.ale > p.y[k] + 0.1; };
  const cabo = (p: Tramo, k: 0 | 1, V: Tramo[]): Cabo | null => {
    const v = vecino(p, k, V); if (v) return v; if (!sigueMuro(p, k)) return 'esquina';
    for (let e = 0.12; e < Math.min(2.5, p.L - 1); e += 0.1) { const s = k ? p.L - e : e; const alto = p.t === 'M' ? V.find((q) => q.t === 'A' && Math.hypot(q.a[0] - p.a[0], q.a[1] - p.a[1]) + Math.hypot(q.b[0] - p.b[0], q.b[1] - p.b[1]) < 0.2) : undefined, fin = alto ? Math.max(p.y[k], alto.y[0] + (alto.y[1] - alto.y[0]) * (s / p.L)) - 0.03 : p.ale; if (libreEn(p, s, p.y[k] - 0.05, fin)) return { s, ale: fin }; }
    return null;
  };
  let vivos = tramos;
  for (let n = -1; n !== vivos.length;) { n = vivos.length; const V = vivos; vivos = V.filter((p) => cabo(p, 0, V) && cabo(p, 1, V)); }
  // De casa a casa el mazo sigue a la misma altura siempre que los huecos de las dos lo dejen; si no, salva el desnivel en vertical por la junta.
  for (const p of vivos) { const v = vecino(p, 1, vivos); if (!v) continue; const q = v.q, lo = Math.max(p.lo, q.lo), hi = Math.min(p.hi, q.hi); if (lo <= hi) p.y[1] = q.y[0] = Math.min(hi, Math.max(lo, (p.y[1] + q.y[0]) / 2)); }
  const R = 0.0125, SEP = 0.02, cuenta = { casa: 0, junta: 0, esquina: 0, alero: 0 };
  const hilo = (p: V3, q: V3, n: P2) => {
    m.quad([p[0], p[1] - R, p[2]], [q[0], q[1] - R, q[2]], [q[0], q[1] + R, q[2]], [p[0], p[1] + R, p[2]], CABLE, [n[0], 0, n[1]]);
    m.quad([p[0], p[1] - R, p[2]], [q[0], q[1] - R, q[2]], [q[0] - n[0] * SEP, q[1] - R, q[2] - n[1] * SEP], [p[0] - n[0] * SEP, p[1] - R, p[2] - n[1] * SEP], CABLE, [0, -1, 0]);
  };
  const sube = (p: Tramo, s: number, y0: number, y1: number) => { const P = (o: number, y: number): V3 => [p.a[0] + p.u[0] * (s + o) + p.n[0] * SEP, y, p.a[1] + p.u[1] * (s + o) + p.n[1] * SEP]; m.quad(P(-R, y0 - R), P(R, y0 - R), P(R, y1 + R), P(-R, y1 + R), CABLE, [p.n[0], 0, p.n[1]]); };
  m.con(MAT.plastico, () => { for (const p of vivos) {
    let s0 = 0, s1 = p.L;
    // Entre dos paredes a distinto fondo, el cable dobla la esquina por el canto de la que sobresale.
    { const c = cabo(p, 1, vivos)!; if (c !== 'esquina' && 'q' in c) { const e = p.b, f = punto(c.q, c.k), D = Math.hypot(f[0] - e[0], f[1] - e[1]), sal = (f[0] - e[0]) * p.n[0] + (f[1] - e[1]) * p.n[1]; if (Math.abs(sal) > 0.1) {
      const g = sal < 0 ? 1 : -1, l: P2 = [p.u[0] * g, p.u[1] * g], y = sal < 0 ? c.q.y[c.k] : p.y[1], P = (o: P2, n: P2): V3 => [o[0] + (l[0] + n[0]) * SEP, y, o[1] + (l[1] + n[1]) * SEP]; if (D > 0.1) hilo(P(e, p.n), P(f, c.q.n), l); } } }
    for (const k of [0, 1] as const) { const c = cabo(p, k, vivos)!; if (c === 'esquina') cuenta.esquina++; else if ('q' in c) { const d = Math.abs(c.q.y[c.k] - p.y[k]); if (d > 0.03) { cuenta.junta++; const e = punto(p, k), f = punto(c.q, c.k), saliente = (f[0] - e[0]) * p.n[0] + (f[1] - e[1]) * p.n[1]; /* si una pared sobresale, la bajante va por ella */ if (saliente < -0.02 || (saliente <= 0.02 && (k || c.q.t !== p.t))) sube(p, k ? p.L - 0.03 : 0.03, Math.min(p.y[k], c.q.y[c.k]), Math.max(p.y[k], c.q.y[c.k])); } else cuenta.casa++; } else { cuenta.alero++; if (k) s1 = c.s; else s0 = c.s; sube(p, c.s, p.y[k], c.ale + 0.02); } }
    const l = s1 - s0, k = Math.max(1, Math.round(l / 1.3)), en = (i: number): V3 => { const s = s0 + (l * i) / k, y = p.y[0] + (p.y[1] - p.y[0]) * ((s - s0) / l); return [p.a[0] + p.u[0] * s + p.n[0] * SEP, y, p.a[1] + p.u[1] * s + p.n[1] * SEP]; };
    for (let i = 0; i < k; i++) { const a = en(i), b = en(i + 1), c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.025, (a[2] + b[2]) / 2]; hilo(a, c, p.n); hilo(c, b, p.n); }
  } });

  // ---- farolas de pared ----
  const libre = (x: number, z: number, alto: number, hondo: number, radio: number, margen = 0.2, sobre = false) => {
    const w = T.fachada(x, z); if (!w || w.D > 3) return null; let r: { x: number; z: number; n: P2; y: number } | null = null, D = Infinity;
    for (let s = margen; s <= w.L - margen; s += 0.1) { const e = Math.abs(s - w.s); if (e > radio || e >= D) continue;
      const px = w.p[0] + w.u[0] * (s - w.s), pz = w.p[1] + w.u[1] * (s - w.s), g = suelo(px + w.n[0] * 0.4, pz + w.n[1] * 0.4), y = Math.min(g + alto, w.ale - 0.35);
      if (y - g < Math.min(2.4, alto - 0.35) || T.enCasa(px + w.n[0] * 0.7, pz + w.n[1] * 0.7)) continue;
      if (!sobre && HUECOS.some((h) => Math.abs((px - h.x) * h.nx + (pz - h.z) * h.nz) < 0.3 && Math.abs((px - h.x) * h.ux + (pz - h.z) * h.uz) < h.w / 2 + 0.2 && y + 0.15 > h.y0 && y - hondo < h.y1)) continue;
      D = e; r = { x: px, z: pz, n: w.n, y }; }
    return r; };
  C.farolas.forEach((f, i) => {
    const w = libre(f.x, f.z, f.h, f.t === 'forja' ? 0.6 : 0.35, 2); if (!w) { console.warn('farola de pared sin sitio', f.ref, f.x, f.z); return; }
    const P = mira(w.x, w.z, w.n), y = w.y; PUESTOS.set('c' + i, { t: 'farola_pared', x: w.x, z: w.z, y, de: [f.x, f.z], alto: 0, r: 0 });
    m.con(MAT.metal, () => {
      if (f.t === 'forja') { P.caja(m, -0.06, 0.06, y - 0.12, y + 0.12, 0, 0.05, FORJA); P.caja(m, -0.025, 0.025, y - 0.025, y + 0.025, 0, 0.62, FORJA); P.caja(m, -0.02, 0.02, y - 0.32, y, 0.02, 0.06, FORJA); P.caja(m, -0.11, 0.11, y - 0.5, y - 0.12, 0.49, 0.71, '#efe2b4'); for (const s of [-0.11, 0.11]) P.caja(m, s - 0.01, s + 0.01, y - 0.52, y - 0.1, 0.48, 0.72, FORJA); P.caja(m, -0.15, 0.15, y - 0.12, y - 0.04, 0.45, 0.75, FORJA); return; }
      brazoFarola(m, P, y);
    });
  });

  // ---- placas de calle ----
  for (const p of C.placas as { x: number; z: number; n: N; y: number; l: string[]; barro?: number; ref: string }[]) {
    const w = libre(p.x, p.z, p.y, 0.3, 1.2); if (!w) { console.warn('placa sin pared', p.ref); continue; }
    const P = mira(w.x, w.z, w.n), a = p.barro ? 0.26 : 0.23, h = p.l.length > 2 ? 0.2 : 0.16, y = w.y;
    caja(P, -a, a, y - h, y + h, 0, 0.018, p.barro ? '#e9e1cd' : BLANCO, MAT.plastico);
    m.con(MAT.plastico, () => { const c = p.barro ? '#4a4f8a' : TINTA, v = 0.021; for (const [s0, s1, y0, y1] of [[-a + 0.012, a - 0.012, y + h - 0.02, y + h - 0.012], [-a + 0.012, a - 0.012, y - h + 0.012, y - h + 0.02], [-a + 0.012, -a + 0.02, y - h + 0.012, y + h - 0.012], [a - 0.02, a - 0.012, y - h + 0.012, y + h - 0.012]]) P.plano(m, s0, s1, y0, y1, v, c); });
    if (p.l.length > 2) p.l.forEach((t, k) => texto(P, t, 0, y + 0.105 - k * 0.085, k === 1 || k === 2 ? 0.055 : 0.032, 0.022, '#33305a', true, a * 1.75));
    else { // escudo de Moyuela a la izquierda y las dos líneas de la placa
      m.con(MAT.plastico, () => { P.plano(m, -a + 0.05, -a + 0.115, y + 0.01, y + 0.1, 0.021, '#2f4a3c'); P.plano(m, -a + 0.055, -a + 0.11, y + 0.02, y + 0.045, 0.023, '#c4783a'); P.plano(m, -a + 0.06, -a + 0.105, y + 0.105, y + 0.125, 0.021, '#c9a03a'); });
      texto(P, p.l[0], 0.045, y + 0.025, 0.06, 0.022, TINTA, true, 0.26); texto(P, p.l[1], 0, y - 0.095, 0.06, 0.022, TINTA, true, a * 1.72); }
  }

  // ---- contenedores de basura: cuba con tapa y ruedas ----
  C.contenedores.forEach((c, i) => {
    const P = mira(c.x, c.z, c.n), g = Math.min(...[-0.6, 0.6].flatMap((s) => [-0.45, 0.45].map((v) => { const q = P.en(s, 0, v); return suelo(q[0], q[2]); }))) - ((c as { baja?: number }).baja ?? 0), W = 0.66, F = 0.5;
    const e = (s: number, y: number, v: number) => P.en(s, g + y, v), oscuro = '#24272a';
    m.con(MAT.plastico, () => {
      const cara = (a: V3, b: V3, q: V3, r: V3, n: V3) => m.quad(a, b, q, r, c.c, n), B = 0.86;
      for (const v of [-1, 1]) { cara(e(-W * B, 0.2, F * B * v), e(W * B, 0.2, F * B * v), e(W, 1.12, F * v), e(-W, 1.12, F * v), [P.nx * v, -0.1, P.nz * v]); cara(e(W * B * v, 0.2, -F * B), e(W * B * v, 0.2, F * B), e(W * v, 1.12, F), e(W * v, 1.12, -F), [P.ux * v, -0.1, P.uz * v]); }
      m.quad(e(-W * B, 0.2, -F * B), e(W * B, 0.2, -F * B), e(W * B, 0.2, F * B), e(-W * B, 0.2, F * B), oscuro, [0, -1, 0]);
      P.caja(m, -W - 0.04, W + 0.04, g + 1.1, g + 1.17, -F - 0.04, F + 0.05, c.c); m.quad(e(-W, 1.17, F), e(W, 1.17, F), e(W, 1.33, -F), e(-W, 1.33, -F), c.c, [P.nx * 0.16, 1, P.nz * 0.16]); m.quad(e(-W, 1.17, -F), e(W, 1.17, -F), e(W, 1.33, -F), e(-W, 1.33, -F), c.c, [-P.nx, 0, -P.nz]); for (const s of [-1, 1]) m.tri(e(W * s, 1.17, F), e(W * s, 1.17, -F), e(W * s, 1.33, -F), c.c, [P.ux * s, 0, P.uz * s]);
      for (const s of [-W * 0.78, W * 0.78]) for (const v of [-F * 0.72, F * 0.72]) { P.caja(m, s - 0.03, s + 0.03, g, g + 0.2, v - 0.09, v + 0.09, oscuro); }
      P.caja(m, -0.16, 0.16, g + 0.98, g + 1.02, F, F + 0.05, oscuro);
    });
    PUESTOS.set('k' + i, { t: 'contenedor', x: c.x, z: c.z, de: [c.x, c.z], alto: 1.35, r: 0.5 });
    const r = [[-W, -F], [W, -F], [W, F], [-W, F]].map(([s, v]) => P.en(s, 0, v)); r.forEach((p, k) => { const q = r[(k + 1) % 4]; segs.push([p[0], p[2], q[0], q[2]]); });
  });

  // ---- cables que cruzan la calle, siempre de una fachada a otra ----
  for (const c of C.cruces) {
    const p = [c.a, c.b].map(([x, z]) => { const w = T.fachada(x, z); if (!w || w.D > 1) return null; const g = suelo(w.p[0] + w.n[0] * 0.4, w.p[1] + w.n[1] * 0.4), y = Math.min(g + c.h, w.ale - 0.3); if (y - g < 3.6) return null; const P = mira(w.p[0], w.p[1], w.n); caja(P, -0.03, 0.03, y - 0.3, y + 0.05, 0, 0.09, '#55585a', MAT.metal); return [w.p[0] + w.n[0] * 0.08, y, w.p[1] + w.n[1] * 0.08] as V3; });
    if (!p[0] || !p[1]) { console.warn('cruce de cable sin apoyo', c.ref); continue; }
    const [a, b] = p as [V3, V3], l = Math.hypot(b[0] - a[0], b[2] - a[2]); K.cable(a, b, Math.min(0.4, l * 0.025), 0.0125); if (c.dos) K.cable([a[0], a[1] - 0.25, a[2]], [b[0], b[1] - 0.25, b[2]], Math.min(0.45, l * 0.03), 0.009);
  }

  // ---- piezas sueltas ----
  for (const r of C.rotulos) { const w = libre(r.x, r.z, r.y, 0.3, 1.5, r.w + 0.1, !!(r as { sobre?: number }).sobre); if (!w) { console.warn('rótulo sin pared', r.ref); continue; } const P = mira(w.x, w.z, w.n); caja(P, -r.w, r.w, w.y - r.h, w.y + r.h, -0.12, 0.03, BLANCO, MAT.plastico); r.l.forEach((t, i) => texto(P, t, 0, w.y + 0.05 - i * 0.2, 0.13, 0.034, FORJA, true, r.w * 1.7)); }
  // Escuadras de hierro de los tendidos, buzones de casa, el foco de la nave blanca y el poste con flecha de ruta.
  const muroEn = (x: number, z: number, h: number) => { const w = libre(x, z, h, 0.3, 1); return w && Math.abs(w.y - suelo(w.x + w.n[0] * 0.4, w.z + w.n[1] * 0.4) - h) < 1.2 ? { P: mira(w.x, w.z, w.n), y: w.y } : (console.warn('sin pared libre', x, z), null); };
  for (const [x, z, h] of C.escuadras) { const w = muroEn(x, z, h); if (w) { caja(w.P, -0.025, 0.025, w.y - 0.45, w.y, 0, 0.04, '#55585a', MAT.metal); caja(w.P, -0.025, 0.025, w.y - 0.05, w.y, 0.04, 0.34, '#55585a', MAT.metal); caja(w.P, -0.04, 0.04, w.y, w.y + 0.08, 0.26, 0.34, '#7a4a35', MAT.metal); } }
  for (const [x, z, h, c] of C.buzones as [number, number, number, string][]) { const w = muroEn(x, z, h); if (w) { caja(w.P, -0.13, 0.13, w.y - 0.16, w.y + 0.16, 0, 0.1, c, MAT.metal); caja(w.P, -0.09, 0.09, w.y + 0.07, w.y + 0.09, 0.1, 0.105, '#b9bcbd', MAT.metal); } }
  { const [x, z, h] = C.foco, w = muroEn(x, z, h); if (w) { caja(w.P, -0.03, 0.03, w.y - 0.05, w.y + 0.05, 0, 0.16, FORJA, MAT.metal); caja(w.P, -0.16, 0.16, w.y - 0.13, w.y + 0.11, 0.16, 0.26, FORJA, MAT.metal); caja(w.P, -0.13, 0.13, w.y - 0.1, w.y + 0.08, 0.26, 0.265, '#e6e3d2', MAT.plastico); } }
  { const [x, z, h] = C.flecha, g = suelo(x, z), P = mira(x, z, [-0.55, 0.84]); palo(x, z, h, 0.06, '#8a6a48'); caja(P, -0.32, 0.26, g + h - 0.34, g + h - 0.16, 0.06, 0.09, '#9a7850', MAT.plastico); segs.push([x - 0.06, z, x + 0.06, z]); }
  // Iglús verdes del vidrio, junto a la carretera.
  for (const [x, z] of C.iglu) {
    const g = suelo(x, z), A = [[0.62, 0], [0.7, 0.35], [0.68, 0.8], [0.5, 1.2], [0.22, 1.42], [0, 1.47]], n = 14;
    const e = (t: number, [r, y]: number[]): V3 => [x + Math.cos(t) * r, g + y, z + Math.sin(t) * r];
    m.con(MAT.plastico, () => { for (let i = 0; i + 1 < A.length; i++) for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832, b = ((k + 1) / n) * 6.2832, q = (a + b) / 2, sube = (A[i][0] - A[i + 1][0]) / (A[i + 1][1] - A[i][1]); m.quad(e(a, A[i]), e(b, A[i]), e(b, A[i + 1]), e(a, A[i + 1]), '#2f7a45', [Math.cos(q), sube, Math.sin(q)]); } });
    segs.push([x - 0.6, z, x + 0.6, z], [x, z - 0.6, x, z + 0.6]);
  }
  for (const [x, z] of C.hitos) { const g = suelo(x, z); m.con(MAT.plastico, () => { for (const [y0, y1, c] of [[0, 0.32, '#2f7a45'], [0.32, 0.46, BLANCO], [0.46, 0.65, '#2f7a45']] as const) poste(m, x, z, g + y0, g + y1, 0.045, c); }); segs.push([x - 0.05, z, x + 0.05, z]); }
  { // Espejo de tráfico en la bajante del portón de la calle Rector.
    const { x, z, n, y: h } = C.espejo, P = mira(x, z, n), y = suelo(x + n[0] * 0.5, z + n[1] * 0.5) + h; caja(P, -0.02, 0.02, y - 0.02, y + 0.02, 0, 0.16, GRIS, MAT.metal); m.con(MAT.metal, () => { disco(P, 0, y, 0.3, 0.17, '#5d6163', 28); disco(P, 0, y, 0.27, 0.176, '#c9d6dd', 28); }); m.con(MAT.plastico, () => { for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.2832, b = ((k + 1) / 28) * 6.2832, e = (t: number, v: number) => P.en(Math.cos(t) * 0.3, y + Math.sin(t) * 0.3, v); m.quad(e(a, 0.1), e(b, 0.1), e(b, 0.17), e(a, 0.17), '#5d6163', [P.ux * Math.cos(a), Math.sin(a), P.uz * Math.cos(a)]); } }); }
  for (const s of C.prohibido) { // Vado permanente: chapa amarilla con el disco de prohibido aparcar.
    const P = mira(s.x, s.z, s.n), y = suelo(s.x + s.n[0] * 0.5, s.z + s.n[1] * 0.5) + s.y, v = 0.13; caja(P, -0.15, 0.15, y - 0.2, y + 0.2, 0.02, v, '#e8c52e', MAT.plastico); m.con(MAT.plastico, () => { disco(P, 0, y + 0.04, 0.125, v + 0.004, ROJO, 24); disco(P, 0, y + 0.04, 0.095, v + 0.008, AZUL, 24); const r = 0.075, k = 0.012; poli(P, [[-r - k, y + 0.04 + r - k], [-r + k, y + 0.04 + r + k], [r + k, y + 0.04 - r + k], [r - k, y + 0.04 - r - k]], v + 0.012, ROJO); }); texto(P, 'VADO', 0, y - 0.165, 0.045, v + 0.005, FORJA); }
  for (const p of C.postes as { x: number; z: number; alto: number; c?: string }[]) { palo(p.x, p.z, p.alto, 0.11, p.c ?? '#6d5643'); PUESTOS.set('p' + p.x, { t: 'poste', x: p.x, z: p.z, de: [p.x, p.z], alto: p.alto, r: 0.11 }); }
  for (const p of C.mastiles) { // Tubo sujeto a la nave, con su luminaria.
    const w = T.fachada(p.x, p.z); if (!w) continue; const P = mira(w.p[0], w.p[1], w.n), g = suelo(w.p[0] + w.n[0] * 0.5, w.p[1] + w.n[1] * 0.5), y = g + p.alto, a = Math.min(w.ale, y) - 0.9;
    m.con(MAT.metal, () => { P.caja(m, -0.03, 0.03, a, y, 0.03, 0.09, GRIS); for (const h of [a + 0.15, a + 0.6]) P.caja(m, -0.06, 0.06, h, h + 0.04, 0, 0.1, GRIS); P.caja(m, -0.02, 0.02, y - 0.05, y - 0.01, 0.05, 0.85, GRIS); P.caja(m, -0.11, 0.11, y - 0.08, y + 0.02, 0.8, 1.3, '#aeb3b6'); P.caja(m, -0.085, 0.085, y - 0.1, y - 0.08, 0.85, 1.26, '#f3ecd2'); }); }
  { // P-17, estrechamiento de calzada: triángulo con borde rojo y las dos líneas que se acercan.
    const { x, z, n, alto } = C.p17, P = mira(x, z, n), y = suelo(x, z) + alto - 0.75; palo(x, z, alto); const tri = (k: number): P2[] => [[-0.42 * k, y + 0.24 - 0.24 * k], [0.42 * k, y + 0.24 - 0.24 * k], [0, y + 0.24 + 0.49 * k]];
    m.con(MAT.plastico, () => { poli(P, tri(1), 0.05, ROJO); poli(P, tri(0.74), 0.055, BLANCO); for (const s of [-1, 1]) poli(P, [[0.15 * s, y + 0.1], [0.11 * s, y + 0.1], [0.11 * s, y + 0.2], [0.045 * s, y + 0.28], [0.045 * s, y + 0.42], [0.085 * s, y + 0.42], [0.085 * s, y + 0.3], [0.15 * s, y + 0.22]], 0.06, FORJA); });
    const Q = mira(x, z, [-n[0], -n[1]]); m.con(MAT.metal, () => poli(Q, tri(1), -0.045, '#a5a9ab')); }
  console.info(`${vivos.length} tramos de cable grapado; ${sin} sin hueco libre a su altura y ${tramos.length - vivos.length} quitados por no tener remate. Cabos: ${cuenta.casa} siguen en la casa vecina, ${cuenta.junta} salvan un desnivel, ${cuenta.esquina} en esquina y ${cuenta.alero} suben al alero o al cable de arriba`);
}
