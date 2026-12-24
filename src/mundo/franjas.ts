/** Franjas pavimentadas entre la calzada y las fachadas. Los contornos salen de scripts/franjas.py, contrastados con la foto aérea del IGN. */
import { ShapeUtils, Vector2 } from 'three';
import { alturaSuelo, azar, pares, type Datos } from '../datos';
import { faldon } from './bordes';
import { estiloFirme, franjasAcera } from './calles';
import { MAT, matiz, type Malla, type V3 } from './malla';

type P2 = [number, number];
const ARRIBA: V3 = [0, 1, 0], C = 2;

export function mallaFranjas(m: Malla, d: Datos) {
  const suelo = (x: number, z: number) => alturaSuelo(d, x, z), calle = new Map(d.calles.map((c) => [c.id, c]));
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  const aceras = franjasAcera(d);
  for (const [nq, q] of (d.franjas ?? []).entries()) {
    const c = calle.get(q.c); if (!c || !aceras.has(nq)) continue; // el resto forma parte del firme (calles.ts)
    const n = c.nombre ?? '', f = estiloFirme(c), r = pares(q.p), via = c.tipo === 'tertiary' || c.tipo === 'primary';
    // San Clemente lleva acera de baldosa con bordillo de unos 12 cm; la carretera, franja de hormigón claro; el resto, el mismo firme de la calle.
    const alta = /San Clemente/.test(n), sobre = alta ? 0.25 : Math.min(0.12, f.sobre - 0.01), mat = alta ? MAT.baldosa : via ? MAT.hormigon : f.mat, color = alta ? '#9f9383' : via ? '#94897b' : f.color;
    m.con(mat, () => {
      for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
        for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
          for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const w = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false); for (let k = 1; k + 1 < w.length; k++) m.tri(...([w[0], w[k], w[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), matiz(color, azar(c.id + Math.floor(i / 2) * 31 + Math.floor(j / 2)), 0.04), ARRIBA); } } }
    });
    // Remates: borde libre hacia la tierra y, en las aceras altas, bordillo hacia la calzada.
    let area = 0; r.forEach((a, k) => { const b = r[(k + 1) % r.length]; area += a[0] * b[1] - b[0] * a[1]; }); const s = area > 0 ? 1 : -1;
    r.forEach((a, k) => {
      const b = r[(k + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), clase = q.b[k]; if (L < 0.05 || (clase !== '1' && !(clase === '3' && alta))) return;
      const nx = ((b[1] - a[1]) / L) * s, nz = (-(b[0] - a[0]) / L) * s, N = Math.max(1, Math.round(L / 1.2)), l = Array.from({ length: N + 1 }, (_, i): V3 => { const x = a[0] + ((b[0] - a[0]) * i) / N, z = a[1] + ((b[1] - a[1]) * i) / N; return [x, suelo(x, z) + sobre, z]; });
      if (!alta) { faldon(m, l, () => [nx, nz], suelo, color, mat, Math.round(a[0] * 3 + k)); return; }
      m.con(MAT.piedra, () => { for (let i = 0; i < N; i++) { const p = l[i], e = l[i + 1], v = (w: V3, o: number, h: number): V3 => [w[0] + nx * o, w[1] + h, w[2] + nz * o], t = matiz('#b3ab9e', azar(i * 3 + a[0]), 0.1); m.quad(v(p, 0, 0.008), v(e, 0, 0.008), v(e, 0.15, 0.004), v(p, 0.15, 0.004), t, ARRIBA); m.quad(v(p, 0.15, 0.004), v(e, 0.15, 0.004), v(e, 0.17, -0.4), v(p, 0.17, -0.4), t, [nx, 0, nz]); } });
    });
  }
}
