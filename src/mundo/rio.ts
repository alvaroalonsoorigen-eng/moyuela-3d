// Lámina de agua de los ríos sobre el trazado de OpenStreetMap. La anchura es orientativa.
import { alturaTerreno, type Datos } from '../datos';
import { Malla, MAT, type V3 } from './malla';

/** Dentro de una calle (con su arcén): ahí no se dibujan ni la grava ni el agua, que en la realidad van por debajo. */
export function enCalle(d: Datos, x: number, z: number, margen = 0.6) {
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], ex = c.p[k + 3] - ax, ez = c.p[k + 5] - az; if (Math.abs(ax - x) > 200 && Math.abs(ax + ex - x) > 200) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(ax + ex * t - x, az + ez * t - z) < c.ancho / 2 + margen) return true;
  }
  return false;
}

export function mallaRio(d: Datos): Malla {
  const m = new Malla(), c = d.casco; m.mat = MAT.somera;
  const x1 = c.x0 + (c.nx - 1) * c.paso, z1 = c.z0 + (c.nz - 1) * c.paso;
  const dentroCasco = (x: number, z: number) => x > c.x0 + 1 && x < x1 - 1 && z > c.z0 + 1 && z < z1 - 1;
  for (const r of d.cauces) {
    if (r.tipo !== 'river') continue;
    // En el centro el Moyuela es un cauce ancho de grava con un hilo de agua (Street View, enero de 2025).
    const pts: [number, number][] = [];
    for (let k = 0; k + 3 < r.p.length; k += 3) {
      const [ax, az, bx, bz] = [r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5]], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.6));
      for (let i = 0; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
    }
    // De la orilla al centro: fuera se hunde en la grava y se deshace en manchas (lo hace el sombreador según el color); dentro gana hondura.
    const F = [-1.75, -1.15, -0.6, 0, 0.6, 1.15, 1.75], SOBRE = [-0.05, 0.14, 0.165, 0.17, 0.165, 0.14, -0.05], TONO = ['#ffffff', '#c8c0b4', '#87796a', '#565349', '#87796a', '#c8c0b4', '#ffffff'];
    const filas = pts.map(([x, z], k): V3[] => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = 1.5 * (0.85 + 0.38 * Math.sin(k * 0.31) + 0.22 * Math.sin(k * 0.83 + 1.7)), giro = 0.55 * Math.sin(k * 0.17 + 0.6) + 0.25 * Math.sin(k * 0.47);
      return F.map((f, i): V3 => { const px = x + nx * (s * f + giro), pz = z + nz * (s * f + giro); return [px, alturaTerreno(d, px, pz) + SOBRE[i], pz]; });
    });
    for (let k = 0; k + 1 < filas.length; k++) {
      if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1]) || enCalle(d, ...pts[k]) || enCalle(d, ...pts[k + 1])) continue;
      for (let f = 0; f < 6; f++) { const [p, q, r, t] = [filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f]]; m.triC(p, q, r, TONO[f], TONO[f + 1], TONO[f + 1], [0, 1, 0]); m.triC(p, r, t, TONO[f], TONO[f + 1], TONO[f], [0, 1, 0]); }
    }
  }
  return m;
}
