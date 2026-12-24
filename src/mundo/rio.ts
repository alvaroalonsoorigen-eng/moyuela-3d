// Lámina de agua de los ríos sobre el trazado de OpenStreetMap. La anchura es orientativa.
import { alturaTerreno, azar, type Datos } from '../datos';
import { Malla, matiz, type V3 } from './malla';

export function mallaRio(d: Datos): Malla {
  const m = new Malla(), c = d.casco;
  const x1 = c.x0 + (c.nx - 1) * c.paso, z1 = c.z0 + (c.nz - 1) * c.paso;
  const dentroCasco = (x: number, z: number) => x > c.x0 + 1 && x < x1 - 1 && z > c.z0 + 1 && z < z1 - 1;
  for (const r of d.cauces) {
    if (r.tipo !== 'river') continue;
    // En el centro el Moyuela es un cauce ancho de grava con un hilo de agua (Street View, enero de 2025).
    const pts: [number, number][] = [];
    for (let k = 0; k + 3 < r.p.length; k += 3) {
      const [ax, az, bx, bz] = [r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5]], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2));
      for (let i = 0; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
    }
    const tira = (w: number, sobre: number, color: string) => {
      const filas = pts.map(([x, z], k): V3[] => {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = w * (0.85 + 0.38 * Math.sin(k * 0.31) + 0.22 * Math.sin(k * 0.83 + 1.7));
        return [-1, -0.5, 0, 0.5, 1].map((f): V3 => { const px = x + nx * s * f, pz = z + nz * s * f; return [px, alturaTerreno(d, px, pz) + sobre, pz]; });
      });
      for (let k = 0; k + 1 < filas.length; k++) {
        if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1])) continue;
        for (let f = 0; f < 4; f++) m.quad(filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f], matiz(color, azar(k * 5 + f), 0.07), [0, 1, 0]);
      }
    };
    tira(1.15, 0.17, '#8a8f84');
  }
  return m;
}
