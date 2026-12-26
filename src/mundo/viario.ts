/** Postes, tendidos, señales y paneles vistos uno a uno en Street View (data/raw/sv-4.json).
 *  Las vistas solo dicen qué hay: `scripts/unir.py` saca los postes de la calzada y aquí cada cable se ata a su poste o a la fachada del Catastro. */
import type { Datos } from '../datos';
import type { Piezas, P2 } from './detalles';
import { alero, type Segmento } from './edificios';
import { MAT, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import { asienta, pies, PUESTOS } from './asiento';

type Suelo = (x: number, z: number) => number;
const NEGRO = '#22252a', ROJO = '#c2262d', BLANCO = '#f2f1ec', AZUL = '#1f56a8', DORSO = '#a5a9ab', GRIS = '#9aa0a4';

export function mallaViario(d: Datos, suelo: Suelo, m: Malla, segs: Segmento[], K: Piezas) {
  const V = d.viario; if (!V) return;
  // Las farolas van primero: las señales que cuelgan de ellas las siguen.
  const farolas = [...pies(d)].filter(([i]) => d.mobiliario![i].t === 'farola_pie').map(([, q]) => q);
  const { hacia, texto, disco, poli, palo, cable, frente, caja } = K;
  const cerca = (x: number, z: number, a: P2, b: P2): P2 => { const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return [a[0] + ex * t, a[1] + ez * t]; };
  /** Punto más próximo del eje de una calle y sentido de la marcha que deja la señal a la derecha. */
  const marcha = (x: number, z: number) => { let D = 1e9, r = { p: [x, z] as P2, u: [0, 1] as P2 }; for (const c of d.calles) { if (['track', 'path', 'footway', 'steps'].includes(c.tipo)) continue; for (let k = 0; k + 3 < c.p.length; k += 3) { const a: P2 = [c.p[k], c.p[k + 2]], b: P2 = [c.p[k + 3], c.p[k + 5]], p = cerca(x, z, a, b), q = Math.hypot(p[0] - x, p[1] - z); if (q < D) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; D = q; r = { p, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; } } }
    if ((x - r.p[0]) * -r.u[1] + (z - r.p[1]) * r.u[0] < 0) r.u = [-r.u[0], -r.u[1]]; return r; };
  /** Fachada más cercana: el punto de la pared, su normal hacia fuera y la altura del alero. */
  const pared = (x: number, z: number, hacia?: P2) => { let D = 1e9, r = { p: [x, z] as P2, n: [0, 1] as P2, tope: 9, L: 0 }; for (const e of d.edificios) { if (!e.plantas || Math.abs(e.p[0] - x) > 60) continue; const n = e.p.length / 2; let s = 0; for (let k = 0; k < n; k++) s += e.p[k * 2] * e.p[((k + 1) % n) * 2 + 1] - e.p[((k + 1) % n) * 2] * e.p[k * 2 + 1];
      for (let k = 0; k < n; k++) { const a: P2 = [e.p[k * 2], e.p[k * 2 + 1]], b: P2 = [e.p[((k + 1) % n) * 2], e.p[((k + 1) % n) * 2 + 1]], p = cerca(x, z, a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = s > 0 ? 1 : -1; let q = Math.hypot(p[0] - x, p[1] - z);
        // Si se sabe hacia dónde sale el cable, manda la cara que mira hacia allí.
        if (hacia && ((b[1] - a[1]) * g * (hacia[0] - p[0]) - (b[0] - a[0]) * g * (hacia[1] - p[1])) / l < -0.15) q += 3;
        if (q < D) { D = q; r = { p, n: [((b[1] - a[1]) / l) * g, (-(b[0] - a[0]) / l) * g], tope: alero(e), L: l }; } } } return { ...r, D }; };

  // ---- postes ----
  const puntas: { x: number; z: number; ox: number; oz: number; g: number; alto: number }[] = [];
  for (const p0 of V.postes) {
    // El sitio se busca desde la lectura original, no desde un arreglo anterior.
    const q0 = (p0 as { fijo?: number }).fijo ? p0 : asienta(d, p0.ox, p0.oz, p0.alto, 0.14), p = { ...p0, x: q0.x, z: q0.z }; PUESTOS.set(p.id, { t: 'poste', x: p.x, z: p.z, de: [p.ox, p.oz], alto: p.alto, r: 0.14 });
    const g = suelo(p.x, p.z), P = hacia(p.x, p.z, marcha(p.x, p.z).p), madera = p.material === 'madera', redondo = p.material.startsWith('metal'), c = madera ? '#6d5643' : redondo ? '#b9bcb9' : p.material === 'hormigon' ? '#a39d92' : '#55524e';
    m.con(madera ? MAT.madera : redondo ? MAT.metal : MAT.hormigon, () => { const T: P2[] = [[-0.5, madera || redondo ? 0.12 : 0.17], [p.alto * 0.5, madera || redondo ? 0.1 : 0.13], [p.alto, madera || redondo ? 0.075 : 0.09]], n = madera || redondo ? 8 : 4;
      const f = (q: number, r: number, y: number) => { const a = ((q + 0.5) / n) * Math.PI * 2, R = n === 4 ? r * 1.414 : r; return P.en(Math.cos(a) * R, g + y, Math.sin(a) * R); };
      for (let i = 0; i < 2; i++) for (let k = 0; k < n; k++) { const a = ((k + 1) / n) * Math.PI * 2; m.quad(f(k, T[i][1], T[i][0]), f(k + 1, T[i][1], T[i][0]), f(k + 1, T[i + 1][1], T[i + 1][0]), f(k, T[i + 1][1], T[i + 1][0]), c, [P.ux * Math.cos(a) + P.nx * Math.sin(a), 0, P.uz * Math.cos(a) + P.nz * Math.sin(a)]); }
      for (let k = 1; k + 1 < n; k++) m.tri(f(0, T[2][1], p.alto), f(k, T[2][1], p.alto), f(k + 1, T[2][1], p.alto), c, [0, 1, 0]); });
    if (p.brazo) m.con(MAT.metal, () => { const y = g + p.alto - 0.7; P.caja(m, -0.03, 0.03, y - 0.03, y + 0.03, 0.05, 1.2, GRIS); if (p.brazo === 'farola') { P.caja(m, -0.12, 0.12, y, y + 0.08, 1.1, 1.7, '#5b6064'); P.caja(m, -0.09, 0.09, y - 0.02, y, 1.15, 1.65, '#f3ecd2'); } });
    segs.push([p.x - 0.12, p.z, p.x + 0.12, p.z], [p.x, p.z - 0.12, p.x, p.z + 0.12]);
    puntas.push({ x: p.x, z: p.z, ox: p.ox, oz: p.oz, g, alto: p.alto });
  }

  // ---- tendidos ----
  /** Lleva el extremo leído a su apoyo: el poste con el que coincide o, si no, la fachada más próxima, por debajo del alero. */
  const ata = ([x, h, z]: V3, otro: V3, dos = false): V3 | null => {
    const q = puntas.map((p) => ({ p, D: Math.hypot(p.ox - x, p.oz - z) })).sort((a, b) => a.D - b.D)[0];
    if (q && q.D < 0.6) return [q.p.x, q.p.g + Math.min(h, q.p.alto - 0.2), q.p.z];
    const w = pared(x, z, [otro[0], otro[2]]); if (w.D > 3.5) return null;
    const px = w.p[0] + w.n[0] * 0.08, pz = w.p[1] + w.n[1] * 0.08, y = suelo(px, pz) + Math.min(h, w.tope - 0.15);
    const P = hacia(w.p[0], w.p[1], [w.p[0] + w.n[0], w.p[1] + w.n[1]]); m.con(MAT.metal, () => { for (const b of dos ? [0, 0.25] : [0]) P.caja(m, -0.025, 0.025, y - b - 0.06, y - b + 0.03, -0.1, 0.12, '#55585a'); });
    return [px, y, pz];
  };
  for (const c of V.cables) { const a = ata(c.de, c.a, !!c.dos), b = ata(c.a, c.de, !!c.dos); if (!a || !b) { console.warn('cable sin apoyo', c); continue; } const l = Math.hypot(b[0] - a[0], b[2] - a[2]); cable(a, b, Math.min(0.55, l * 0.018)); if (c.dos) cable([a[0], a[1] - 0.25, a[2]], [b[0], b[1] - 0.25, b[2]], Math.min(0.6, l * 0.022), 0.012); }

  // ---- señales ----
  const reves = (P: Pared) => { const q = new Pared(P.x, P.z, P.ux, P.uz, 1); q.nx = -P.nx; q.nz = -P.nz; return q; };
  const redondo = (P: Pared, y: number, r: number, v: number, borde: string, fondo: string, dorso = true) => { m.con(MAT.plastico, () => { disco(P, 0, y, r, v, borde, 32); disco(P, 0, y, r * 0.8, v + 0.004, fondo, 32); }); if (dorso) m.con(MAT.metal, () => disco(reves(P), 0, y, r, -v + 0.006, DORSO, 32)); };
  for (const s0 of V.senales) {
    let s = s0; if (s.soporte?.includes('poste')) { const q = (s as { fijo?: number }).fijo ? s : asienta(d, s.x, s.z, (s.alto ?? 2.6) + 0.05, 0.32, 2); s = { ...s, x: q.x, z: q.z }; PUESTOS.set('s' + s0.x, { t: s.tipo, x: s.x, z: s.z, de: [s0.x, s0.z], alto: (s.alto ?? 2.6) + 0.05, r: 0.3 }); }
    const g = suelo(s.x, s.z), e = marcha(s.x, s.z), cam: P2 = s.mira ? [s.x + s.mira[0], s.z + s.mira[1]] : [s.x - e.u[0], s.z - e.u[1]];
    if (s.tipo === 'R-308') {
      // Pegada a la pared o al portón que tiene detrás.
      const pab = s.soporte?.includes('pabell'), w = pared(s.x, s.z), P = pab ? hacia(-15.5, -81.37, [-15.5 - 0.77, -81.37 - 0.64]) : hacia(w.p[0], w.p[1], [w.p[0] + w.n[0], w.p[1] + w.n[1]]), y = suelo(P.x + P.nx, P.z + P.nz) + (s.alto ?? 2) - 0.2, v = pab ? 0.13 : Math.hypot(s.x - 117.6, s.z - 21.8) < 1 ? 0.02 : 0.1, r = 0.2;
      redondo(P, y, r, v, ROJO, AZUL, false); m.con(MAT.plastico, () => { const t = 0.105, k = 0.019, R = r * 0.84; void t; poli(P, [[-R * 0.707 - k, y + R * 0.707 - k], [-R * 0.707 + k, y + R * 0.707 + k], [R * 0.707 + k, y - R * 0.707 + k], [R * 0.707 - k, y - R * 0.707 - k]], v + 0.008, ROJO); }); continue;
    }
    let P: Pared, v = 0.05;
    if (s.tipo === 'panel turístico') { const h = s.alto ?? 2.6, y = g + h - 0.7; palo(s.x, s.z, h); P = hacia(s.x, s.z, cam); caja(P, -0.45, 0.45, y, y + 0.65, 0.03, 0.05, '#a9adac', MAT.metal); m.con(MAT.plastico, () => P.plano(m, -0.41, 0.41, y + 0.2, y + 0.61, 0.054, '#d9dad6')); texto(P, s.texto ?? '', 0, y + 0.05, 0.1, 0.054, NEGRO); continue; }
    if (s.soporte === 'farola') { const f = [...farolas].sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]; P = hacia(f.x, f.z, [f.x + cam[0] - s.x, f.z + cam[1] - s.z]); v = 0.115; m.con(MAT.metal, () => { const y = suelo(f.x, f.z) + (s.alto ?? 2.6) - 0.3; caja(P, -0.09, 0.09, y - 0.02, y + 0.02, -0.08, 0.104, GRIS, MAT.metal); }); }
    else { palo(s.x, s.z, (s.alto ?? 2.4) + 0.02); P = hacia(s.x, s.z, cam); }
    const gy = suelo(P.x, P.z), y = gy + (s.alto ?? 2.6) - 0.32; void g;
    if (s.tipo === 'S-13') K.figura(P, y, v);
    else if (s.tipo === 'R-301') { redondo(P, y, 0.3, v, ROJO, BLANCO); texto(P, s.texto ?? '', 0, y - 0.105, 0.21, v + 0.008, NEGRO); if (s.panel) { caja(P, -0.3, 0.3, y - 0.56, y - 0.34, v - 0.01, v, BLANCO, MAT.plastico); texto(P, 'EN TODO EL', 0, y - 0.435, 0.055, v + 0.004, NEGRO); texto(P, 'CASCO URBANO', 0, y - 0.53, 0.055, v + 0.004, NEGRO); } }
    else if (s.tipo === 'R-205') { redondo(P, y, 0.3, v, ROJO, BLANCO); m.con(MAT.plastico, () => { poli(P, [[-0.07, y + 0.2], [0.07, y + 0.2], [0, y + 0.11]], v + 0.008, NEGRO); poli(P, [[-0.07, y - 0.2], [0.07, y - 0.2], [0, y - 0.11]], v + 0.008, NEGRO); });
      if (s.texto) { texto(P, s.texto, -0.035, y - 0.075, 0.15, v + 0.008, NEGRO); texto(P, 'm', 0.165, y - 0.075, 0.09, v + 0.008, NEGRO); }
      if (typeof s.panel === 'string') { caja(P, -0.3, 0.3, y - 0.53, y - 0.35, v - 0.012, v, NEGRO, MAT.plastico); m.con(MAT.plastico, () => P.plano(m, -0.29, 0.29, y - 0.52, y - 0.36, v + 0.003, BLANCO)); texto(P, s.panel, 0, y - 0.475, 0.07, v + 0.007, NEGRO); } }
  }

  // ---- paneles informativos de las cuevas ----
  const T: Record<string, { w: number; l: string[] }> = { cuevas: { w: 1.05, l: ['LAS CUEVAS', 'DE MOYUELA'] }, planos: { w: 1.8, l: [] }, camino: { w: 1.05, l: ['CAMINO DE LAS CUEVAS', 'Y LOS MIRADORES'] } };
  for (const p of (d.mobiliario ?? []).filter((q) => q.t === 'panel')) {
    const q = T[p.c ?? ''] ?? T.planos, a0 = ((p.r ?? 0) * Math.PI) / 180, P = p.r === undefined ? hacia(p.x, p.z, marcha(p.x, p.z).p) : hacia(p.x, p.z, [p.x + Math.sin(a0), p.z - Math.cos(a0)]), y = suelo(p.x, p.z), w = q.w / 2;
    for (const s of [-w - 0.05, w + 0.05]) { const [a, , b] = P.en(s, 0, 0); m.con(MAT.madera, () => { const h = suelo(a, b); P.caja(m, s - 0.05, s + 0.05, h - 0.3, y + 2.05, -0.05, 0.05, '#7a5d42'); }); }
    caja(P, -w, w, y + 0.85, y + 1.9, -0.025, 0.025, '#7a5d42', MAT.madera); m.con(MAT.plastico, () => {
      P.plano(m, -w + 0.04, w - 0.04, y + 0.89, y + 1.86, 0.029, '#e8e4d6');
      if (q.l.length) { P.plano(m, -w + 0.04, w - 0.04, y + 1.6, y + 1.86, 0.033, '#5d6f45'); P.plano(m, -w + 0.1, w - 0.1, y + 0.96, y + 1.52, 0.033, '#d5cdb6'); }
      else { P.plano(m, -w + 0.1, -0.05, y + 0.95, y + 1.8, 0.033, '#8ea86a'); P.plano(m, 0.05, w - 0.1, y + 0.95, y + 1.8, 0.033, '#d9c46a'); } });
    q.l.forEach((t, k) => { const h = Math.min(0.075, (q.w - 0.16) / (t.length * 0.9)); texto(P, t, 0, y + 1.75 - k * 0.11, h, 0.037, BLANCO); });
    const [a, , b] = P.en(-w, 0, 0), [c, , e] = P.en(w, 0, 0); segs.push([a, b, c, e]);
  }
  void frente;
}
