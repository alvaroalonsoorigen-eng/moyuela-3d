import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type BufferGeometry, Color, type Group, InstancedMesh, Matrix4, type MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { azar, caja, dentro, type Datos } from '../datos';
import { TACTIL } from '../entrada';
import { mata, materialFollaje } from './follaje';
import { alLecho } from './rio';
import { SUELOS } from './parcelas26';

const FUERA = new Set(['cultivo', 'plaza', 'deporte', 'piscina', 'cementerio', 'aparcamiento', 'agua']);

export function puestos(d: Datos): number[][] {
  const r = d.casco, oc = d.colorCasco;
  if (!oc) return [];
  const C = 2;
  const ocupa = new Set<number>();
  const marca = (x: number, z: number) => ocupa.add(Math.floor(x / C) * 100003 + Math.floor(z / C));
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5], L = Math.hypot(bx - ax, bz - az), w = c.ancho / 2 + 1;
    for (let s = 0; s <= L; s += 1) for (let o = -w; o <= w; o += 1) {
      const x = ax + ((bx - ax) * s) / (L || 1) - ((bz - az) / (L || 1)) * o, z = az + ((bz - az) * s) / (L || 1) + ((bx - ax) / (L || 1)) * o;
      marca(x, z);
    }
  }
  for (const e of d.edificios) {
    const b = caja(e.p);
    for (let x = b.x0 - 1; x <= b.x1 + 1; x += 1) for (let z = b.z0 - 1; z <= b.z1 + 1; z += 1) if (dentro(x, z, e.p) || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) marca(x, z);
  }
  // Tampoco sobre las franjas pavimentadas.
  for (const q of [...(d.franjas ?? []), ...SUELOS]) { const b = caja(q.p); for (let x = b.x0; x <= b.x1 + 0.5; x += 0.7) for (let z = b.z0; z <= b.z1 + 0.5; z += 0.7) if (dentro(x, z, q.p)) marca(x, z); }
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) {
    const L = Math.hypot(t[k + 2] - t[k], t[k + 3] - t[k + 1]);
    for (let s = 0; s <= L; s += 1) marca(t[k] + ((t[k + 2] - t[k]) * s) / (L || 1), t[k + 1] + ((t[k + 3] - t[k + 1]) * s) / (L || 1));
  }
  const zonas = d.zonas.filter((z) => FUERA.has(z.tipo)).map((z) => ({ z, b: caja(z.p) }));
  const enZona = (x: number, z: number) => zonas.some(({ z: q, b }) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && dentro(x, z, q.p));
  const out: number[][] = [];
  const paso = 2.5, limpio: number[][] = [[-60, -70, 100, 105], [135, 45, 185, 80], [72, -28, 128, 34], [-222, -200, -176, -155], [-218, -108, -188, -84]];
  for (let z = r.z0 + 1; z < r.z0 + (r.nz - 2) * r.paso; z += paso) for (let x = r.x0 + 1; x < r.x0 + (r.nx - 2) * r.paso; x += paso) {
    if (limpio.some(([a, b, c, e]) => x > a && x < c && z > b && z < e)) continue;
    const jx = x + (azar(x * 7.1 + z) - 0.5) * paso, jz = z + (azar(x + z * 3.3) - 0.5) * paso;
    const i = Math.round((jx - r.x0) / r.paso), j = Math.round((jz - r.z0) / r.paso), k = (j * r.nx + i) * 3;
    const R = oc[k], G = oc[k + 1], B = oc[k + 2];
    const verde = G - (R + B) / 2;
    const p = verde > 6 ? 0.55 : verde > 1 ? 0.25 : 0.06;
    if (azar(jx * 13.7 + jz * 5.1) > p) continue;
    if (ocupa.has(Math.floor(jx / C) * 100003 + Math.floor(jz / C)) || enZona(jx, jz) || alLecho(jx, jz) < (verde > 1 ? 5 : 8)) continue;
    out.push([jx, jz, verde > 6 ? 1 : 0]);
  }
  // Orilla del río: hierba apretada donde la foto aérea es verde.
  for (let z = r.z0 + 1; z < r.z0 + (r.nz - 2) * r.paso; z += 1.3) for (let x = r.x0 + 1; x < r.x0 + (r.nx - 2) * r.paso; x += 1.3) {
    const jx = x + (azar(x * 5.3 + z) - 0.5) * 1.2, jz = z + (azar(x + z * 4.7) - 0.5) * 1.2, k = (Math.round((jz - r.z0) / r.paso) * r.nx + Math.round((jx - r.x0) / r.paso)) * 3;
    if (oc[k + 1] - (oc[k] + oc[k + 2]) / 2 < 3 || azar(jx * 3.1 + jz * 8.3) > 0.6) continue;
    const l = alLecho(jx, jz); if (l < 4.5 || l > 24 || ocupa.has(Math.floor(jx / C) * 100003 + Math.floor(jz / C)) || enZona(jx, jz)) continue;
    out.push([jx, jz, 1]);
  }
  // Broza al pie de las arboledas del río.
  for (const [x, z, r, , h] of d.arboles ?? []) if (h >= 8 && alLecho(x, z) < 45) for (let k = 0; k < 3; k++) {
    const a = azar(x * 3 + z + k * 7) * 6.283, q = 0.6 + r * (0.4 + azar(x + z * 5 + k)), jx = x + Math.cos(a) * q, jz = z + Math.sin(a) * q;
    if (!ocupa.has(Math.floor(jx / C) * 100003 + Math.floor(jz / C)) && !enZona(jx, jz) && alLecho(jx, jz) > 5) out.push([jx, jz, 1]);
  }
  // Solares cerrados con hierba seca a la vista en la foto aérea: matas más juntas, siempre a más de un metro de muros y casas.
  for (const q of d.maleza ?? []) {
    const b = caja(q);
    for (let z = b.z0; z <= b.z1; z += 1.5) for (let x = b.x0; x <= b.x1; x += 1.5) {
      const jx = x + (azar(x * 3.7 + z) - 0.5) * 1.3, jz = z + (azar(x + z * 5.9) - 0.5) * 1.3;
      if (azar(jx * 9.1 + jz * 4.3) > 0.6 || !dentro(jx, jz, q) || ocupa.has(Math.floor(jx / C) * 100003 + Math.floor(jz / C))) continue;
      out.push([jx, jz, 0]);
    }
  }
  return out;
}

const TROZO_M = 40, LEJOS = TACTIL ? 45 : 85;

export function Matas({ lista }: { lista: Float32Array }) {
  const geo = useMemo(() => [mata(3), mata(1)], []);
  const mat = materialFollaje();
  const grupo = useRef<Group>(null), t = useRef(1);
  const trozos = useMemo(() => {
    const r = new Map<string, number[]>();
    for (let k = 0; k < lista.length; k += 4) {
      const x = lista[k], z = lista[k + 2], c = Math.floor(x / TROZO_M) + ',' + Math.floor(z / TROZO_M) + ',' + (lista[k + 3] && azar(x * 5 + z) < 0.45 ? 1 : 0), l = r.get(c);
      if (l) l.push(k); else r.set(c, [k]);
    }
    return [...r].map(([c, l]) => { const [i, j, g] = c.split(',').map(Number); return { l, g, x: (i + 0.5) * TROZO_M, z: (j + 0.5) * TROZO_M, im: null as InstancedMesh | null }; });
  }, [lista]);
  useFrame(({ camera }, dt) => {
    if ((t.current += dt) < 0.25) return;
    t.current = 0;
    let nuevos = 0;
    for (const q of trozos) {
      const d = Math.hypot(q.x - camera.position.x, q.z - camera.position.z), si = d < LEJOS + TROZO_M * 0.71 && camera.position.y < 60;
      if (si && !q.im && nuevos < 6) { q.im = levanta(lista, q.l, geo[q.g], mat); grupo.current?.add(q.im); nuevos++; }
      if (q.im) q.im.visible = si;
    }
  });
  return <group ref={grupo} />;
}

const TONOS = ['#7d8a4a', '#6f7d44', '#8e8f5a', '#9a9468', '#6a7a3e'].map((h) => new Color(h));
function levanta(v: Float32Array, l: number[], geo: BufferGeometry, mat: MeshStandardMaterial) {
  const im = new InstancedMesh(geo, mat, l.length), mt = new Matrix4(), q = new Quaternion(), eje = new Vector3(0, 1, 0), c = new Color();
  l.forEach((k, i) => {
    const x = v[k], z = v[k + 2], t = azar(x * 17 + z * 3), r = (v[k + 3] ? 0.45 : 0.3) + t * 0.45;
    q.setFromAxisAngle(eje, t * 6.28);
    im.setMatrixAt(i, mt.compose(new Vector3(x, v[k + 1] - 0.04, z), q, new Vector3(r, r * (0.55 + t * 0.3), r * (0.8 + t * 0.4))));
    im.setColorAt(i, c.copy(TONOS[Math.floor(azar(x + z * 11) * TONOS.length)]).multiplyScalar(0.9 + t * 0.2));
  });
  im.name = 'matas'; im.receiveShadow = true; im.computeBoundingSphere();
  return im;
}
