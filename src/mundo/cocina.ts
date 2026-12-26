// Construye el pueblo entero fuera del navegador (scripts/cocer.mjs) y lo guarda en trozos compactos.
import type { BufferGeometry } from 'three';
import { alturaSuelo, azar, dentro, suelosExtra, type Datos, type SueloExtra } from '../datos';
import { BANCALES, RAMPA } from './clementedetalle';
import { mallaMuro, preparaMuro } from './muromalta';
import { RELLENOS, mallaCalles } from './calles';
import { montaAnexos, preparaAnexos } from './anexos';
import { rancho } from './rancho';
import { mallaEdificios } from './edificios';
import { mallaMobiliario } from './mobiliario';
import { mallaRio } from './rio';
import { suelosPropios } from './propio';
import { mallaTapias } from './tapias';
import { mallaCasco, mallaEntorno } from './terreno';
import { pisable } from './pisos';
import { mallaSitios } from './sitios';
import { mallaUrbano } from './urbano';
import { puestos } from './Matas';
import { aTapiaPiscina } from './rio';
import { siembra } from './verde/cesped';
import { plantas, SUELOS } from './parcelas26';
import { MAT } from './malla';
import type { Malla } from './malla';
import { empaqueta, type Saco } from './envase';
import { PUEBLO } from '../pueblo';
import { LUGARES } from '../entrada';

/** Lado de los trozos: los grandes van siempre cargados; los finos (ventanas, rejas...) solo cerca. */
export const LADO = 96, FINO = 32;


export function cocer(d: Datos, aviso: (t: string) => void) {
  suelosPropios(d); preparaMuro(d); preparaAnexos(d);
  const suelo = (x: number, z: number) => alturaSuelo(d, x, z);
  const urb = mallaUrbano(d, suelo), ed = mallaEdificios(d.edificios, suelo, d, pisable([mallaCalles(d), urb.malla], suelo)), tap = mallaTapias(d, suelo), mob = mallaMobiliario(d, suelo);
  mob.segmentos.push(...mallaSitios(mob.malla, suelo), ...mallaMuro(d, mob.malla, mob.malla));
  const abre = montaAnexos(d, pisable([mallaCalles(d), urb.malla], suelo), mob);
  rancho(pisable([mallaCalles(d), urb.malla], suelo), mob);
  const troncos = (d.arboles ?? []).filter((q) => q[3] !== 5).flatMap(([x, z]) => { const r = 0.25; return [x - r, z - r, x + r, z - r, x + r, z - r, x + r, z + r, x + r, z + r, x - r, z + r, x - r, z + r, x - r, z - r]; });
  const segs = new Float32Array([...[...ed.segmentos, ...tap.segmentos, ...urb.segmentos, ...mob.segmentos].flat(), ...troncos]);
  const sacos = new Map<string, Saco>(), finos = new Map<string, Saco>();
  // Fuera del alcance del paseo los caminos ya salen en la foto aérea: allí sobran los arcenes y, muy lejos, el firme entero.
  const K = d.casco, lejania = (x: number, z: number) => Math.hypot(Math.max(0, K.x0 - x, x - K.x0 - (K.nx - 1) * K.paso), Math.max(0, K.z0 - z, z - K.z0 - (K.nz - 1) * K.paso));
  const echa = (g: BufferGeometry, capa: string, modo: 'todo' | 'fino' | 'reparte', lado = LADO) => {
    const p = g.attributes.position.array as Float32Array, n = g.attributes.normal.array as Int8Array, c = g.attributes.color.array as Uint8Array, a = g.attributes.aspecto.array as Float32Array;
    for (let t = 0; t < p.length / 9; t++) {
      const o = t * 9, cx = (p[o] + p[o + 3] + p[o + 6]) / 3, cz = (p[o + 2] + p[o + 5] + p[o + 8]) / 3;
      const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2];
      const s2 = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2, l = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz));
      if (s2 < 1e-7) continue;
      if (capa === 'calle') { const D = lejania(cx, cz); if (D > 900 || (D > 160 && s2 < 0.35)) continue; }
      const fino = modo === 'fino' || (modo === 'reparte' && (s2 < 0.03 || s2 / l < 0.02)), L = fino ? FINO : lado, i = Math.floor(cx / L), j = Math.floor(cz / L);
      const M = fino ? finos : sacos, k = (fino ? '' : capa + ',') + i + ',' + j;
      let s = M.get(k);
      if (!s) M.set(k, s = { capa: fino ? 'fino' : capa, i, j, p: [], n: [], c: [], t: [], g: [], m: [], muro: false });
      for (let q = 0; q < 3; q++) {
        const v = t * 3 + q, tp = Math.round(a[v * 4 + 2]);
        s.p.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); s.n.push(n[v * 4], n[v * 4 + 1], n[v * 4 + 2]); s.c.push(c[v * 4], c[v * 4 + 1], c[v * 4 + 2]);
        s.t.push(tp);
        if (tp > 0) { s.muro = true; const w = a[v * 4 + 3]; s.m.push(Math.round(a[v * 4] * 400), Math.round(a[v * 4 + 1] * 400), w < -900 ? -32768 : Math.round(w * 400)); s.g.push(0); }
        else { s.m.push(0, 0, 0); s.g.push(Math.round(a[v * 4 + 1])); }
      }
    }
  };
  // Antes de envasar: `geometria` vacía cada malla al entregarla.
  const sube = pisable([ed.malla, urb.malla, mob.malla], suelo, 1), firmes = pisable([mallaCalles(d), urb.malla, mob.malla], suelo);
  const g = (m: Malla, suave = false) => m.geometria(suave);
  echa(g(mallaCasco(d), true), 'suelo', 'todo', 160); echa(g(mallaEntorno(d), true), 'lejos', 'todo', 1600); echa(g(mallaRio(d)), 'rio', 'todo', 400);
  echa(g(mallaCalles(d)), 'calle', 'reparte'); echa(abre(g(ed.malla)), 'muros', 'todo'); echa(g(tap.malla), 'muros', 'reparte');
  echa(g(urb.malla), 'urbano', 'reparte'); echa(g(mob.malla), 'urbano', 'reparte');
  ed.detalles.forEach((q) => echa(abre(g(q.malla)), 'fino', 'fino'));
  // Los suelos especiales (plaza, aceras, vasos) se guardan como una rejilla de alturas de 12 cm.
  // La rampa de tierra y los bancales de la ermita de San Clemente se suben andando: su cota sale de lo ya dibujado, menos los 10 cm que el firme de la calle levanta sobre el terreno, para entrar sin escalón.
  const rampa: SueloExtra[] = [RAMPA, ...BANCALES].filter((p) => p.length).map((p) => { const xs = p.filter((_, k) => k % 2 === 0), zs = p.filter((_, k) => k % 2 === 1); return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), dentro: (x, z) => dentro(x, z, p), y: (x, z) => Math.max(suelo(x, z), sube(x, z) - 0.1) }; });
  const suelos = [...rampa, ...suelosExtra(d)].map((s) => {
    const paso = 0.125, nx = Math.ceil((s.x1 - s.x0) / paso) + 1, nz = Math.ceil((s.z1 - s.z0) / paso) + 1, v = new Int16Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = s.x0 + i * paso, z = s.z0 + j * paso; v[j * nx + i] = s.dentro(x, z) ? Math.round(s.y(x, z) * 200) : -32768; }
    return { x0: s.x0, z0: s.z0, paso, nx, nz, v };
  });
  // Ninguna mata a menos de 1,1 m de un muro: sus hojas lo atravesaban.
  const pegada = (x: number, z: number) => { for (let k = 0; k < segs.length; k += 4) { const ax = segs[k], az = segs[k + 1], ex = segs[k + 2] - ax, ez = segs[k + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(ax + ex * t - x, az + ez * t - z) < 1.1) return true; } return false; };
  // Ni bajo un ribazo o una piedra del río: asomaba media mata y el resto quedaba enterrado.
  const R = mallaRio(d).posiciones(), tapada = (x: number, z: number) => { for (let o = 0; o < R.length; o += 9) { const ax = R[o] - x, az = R[o + 2] - z, bx = R[o + 3] - x, bz = R[o + 5] - z, cx = R[o + 6] - x, cz = R[o + 8] - z; if (Math.abs(ax) > 9 || Math.abs(az) > 9) continue; const u = bx * cz - cx * bz, v = cx * az - ax * cz, w = ax * bz - bx * az, k = u + v + w; if (Math.abs(k) < 1e-6 || Math.min(u / k, v / k, w / k) < -0.35) continue; if ((u * R[o + 1] + v * R[o + 4] + w * R[o + 7]) / k > suelo(x, z) + 0.1) return true; } return false; };
  // Ni sobre un firme dibujado aparte (explanadas, caminos de las ermitas) o a menos de 80 cm de su borde.
  const pisa = (x: number, z: number) => [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4]].some(([a, b]) => firmes(x + a, z + b) > suelo(x + a, z + b) + 0.09);
  // Césped en pie sobre los suelos de hierba dibujados (piscinas, jardines, bancales y cunetas), sin pisar vasos, losas ni calvas.
  const VASOS = [[-55, -127.1, -42.9, -117.1, -58.6, -95.7, -70, -106.4], [-77.5, -124.5, -69.5, -117.5, -76, -110, -83.5, -116.5]];
  const otros = [...SUELOS.filter((q) => q.mat !== MAT.hierba).map((q) => q.p), ...VASOS];
  const cesped = SUELOS.filter((q) => q.mat === MAT.hierba).flatMap((q) => siembra(q.p, 'cesped', (x, z) => !otros.some((o) => dentro(x, z, o)) && aTapiaPiscina(x, z) > 0.9).map(([x, z, v]) => [x, suelo(x, z) + (q.sobre ?? 0) - 0.07, z, v]));
  const matas = new Float32Array(puestos(d).filter(([x, z]) => azar(x * 3 + z) < 0.75 && !pegada(x, z) && !tapada(x, z) && !pisa(x, z) && !RELLENOS.some((q) => dentro(x, z, q))).flatMap(([x, z, v]) => [Math.round(x * 32) / 32, Math.round(suelo(x, z) * 64) / 64, Math.round(z * 32) / 32, v]).concat(cesped.flat(), plantas().flatMap(([x, z, v, a]) => [x, suelo(x, z) + 0.08 + a, z, v])));
  /** Lo guarda todo: `web` son los datos que necesita la página y `escribe` guarda un archivo y devuelve su nombre. */
  const cierra = (web: Record<string, unknown>, escribe: (nombre: string, datos: Uint8Array) => string) => empaqueta({ d, suelo, sacos: sacos.values(), finos, suelos, segs, cables: urb.cables, matas, lado: LADO, inicio: PUEBLO.inicio ?? LUGARES[0], aviso }, web, escribe, LUGARES);
  return { cierra };
}
