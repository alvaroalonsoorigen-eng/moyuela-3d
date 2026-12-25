import { baja } from './baja';

export type Edificio = {
  id: string; p: number[]; huecos?: number[][]; plantas: number | null; sotanos?: number;
  h0: number; h1: number; color: string | null; uso?: string; estado?: string; ano?: number;
  fuente?: string; especial?: string; at?: number; eje?: [number, number]; fachada?: Fachada;
};
export type Fachada = {
  /** kg: color del portón cuando no es el de las ventanas. */
  kg?: string;
  m: string; c: string; k: string; b?: number; arco?: number; z?: number; e?: string; frente?: number[]; h?: string;
  zc?: string; pb?: number; pj?: number; rc?: string; q?: number; al?: string; bc?: number; mi?: number; ch?: number;
  rj?: number; po?: string; pu?: string; te?: number; mp?: number;
 gw?: number; gh?: number;
  /** agua: lado (x0, z0, x1, z1) que también recibe agua; el tejado da la vuelta a la esquina con su limatesa. */
  agua?: number[];
  /** tu: nave de arco (túnel de chapa); el valor es el color del zócalo. */
  tu?: string;
  /** c2, m2: color y aparejo de la planta alta. pt: tipo de puerta (0 a 3). pv: 1 si la carpintería es metálica. */
  c2?: string; m2?: string; pt?: number; pv?: number; zh?: number; kp?: string;
  /** at: altura del alero sobre la rasante; vu: vuelo; pd: pendiente del tejado. */
  /** un: punto del lado alto cuando el tejado es a un agua. */
  un?: number[];
  cb?: number; no?: number; gi?: number; at?: number; vu?: number; pd?: number;
 ac?: number; fj?: string; sol?: number[][]; kc?: string; 
  /** Otros lados del edificio. Cada uno puede llevar su material y color (m, c, m2, c2, z, zc, zh) y su carpintería (k, kg, kp, pt, rc, po, fj...). */
  otras?: ({ frente: number[]; h: string } & Partial<Omit<Fachada, 'frente' | 'h' | 'otras'>>)[];
};
export type Calle = { id: number; tipo: string; nombre?: string; ancho: number; firme?: string; p: number[] };
export type Zona = { id?: number; tipo: string; nombre?: string; p: number[]; huecos?: number[][] };
export type Poi = { nombre: string; tipo: string; x: number; y: number; z: number };
type MetaRejilla = { x0: number; z0: number; paso: number; nx: number; nz: number; offset: number };
export type Rejilla = MetaRejilla & { v: Int16Array };
type Json = {
  origen: { lat: number; lon: number; alt: number };
  terreno: { casco: MetaRejilla; entorno: MetaRejilla; colorCasco?: number };
  edificios: Edificio[]; calles: Calle[]; cauces: Calle[]; zonas: Zona[]; pois: Poi[];
  arboles?: number[][];
  /** Contornos de solares con hierba vista en la foto aérea (scripts/entorno.py). */
  maleza?: number[][];
  /** Huecos pavimentados entre calle y fachada: calle, contorno y clase de cada lado (0 pared, 1 libre, 2 junta, 3 calzada). */
  /** Postes, tendidos y señales vistos en la calle (data/raw/sv-*.json). */
  viario?: { postes: { id: string; x: number; z: number; ox: number; oz: number; alto: number; material: string; brazo?: 'farola' | 'brazo' }[]; cables: { de: V3_; a: V3_; dos?: number }[]; senales: { x: number; z: number; tipo: string; texto?: string; panel?: string; soporte?: string; alto?: number; mira?: [number, number] }[] };
  franjas?: { c: number; p: number[]; b: string }[];
  tapias?: number[][];
  tapiaTipos?: TipoTapia[];
  sinContencion?: number[][];
  /** 1 si los muros son solo los vistos en Street View: sin contenciones automáticas. */
  soloVistos?: number;
  marquesinas?: number[][];
  mobiliario?: { t: string; x: number; z: number; r?: number; c?: string }[];
  attribution: { texto: string; fuentes: { nombre: string; licencia: string; url: string }[] };
};
type V3_ = [number, number, number];
export type TipoTapia = {
  tipo?: 'piedra' | 'ladrillo' | 'encalada' | 'sillar' | 'tapial' | 'poyete' | 'verja' | 'barandilla' | 'jardin' | 'malla' | 'terraza';
  alto?: number; color?: string; teja?: boolean; opaca?: boolean; murete?: number;
  porton?: 'no' | 'madera' | 'verde' | 'granate' | 'gris' | 'arco' | 'negro' | 'marron' | 'azul' | 'blanco' | 'crema' | 'ocre'; porton_en?: [number, number]; porton_w?: number; porton_h?: number;
 reja_color?: string; reja_h?: number;
  /** Zócalo saliente (alto, color y aparejo), celosía calada encima (alto), color del cerco de la puerta y chapa ciega al pie de la verja (alto). */
  zoc?: number; zoc_color?: string; zoc_marco?: number; celosia?: number; cerco?: string; chapa?: number;
  /** Alto de la chapa ondulada sobre la tapia y número de palets al pie de la valla de malla. */
  onda?: number; palets?: number;
  /** Alto del zócalo en el otro extremo, y cota del zuncho de hormigón de un muro de obra sin terminar. */
  zoc1?: number; obra?: number;
  /** Machones de una verja, en metros desde el principio. */
  pilares?: number[];
  /** Aparejo (el mismo número que en las fachadas) y remate, cuando se han visto en la calle. */
  marco?: number; remate?: 'teja' | 'losa' | 'piedras' | 'nada';
  /** Tapial comido de coronación desigual: [metros desde el principio, alto]. */
  cimas?: [number, number][];
};
export type Datos = Json & { casco: Rejilla; entorno: Rejilla; colorCasco?: Uint8Array };

export async function cargarDatos(): Promise<Datos> {
  const base = import.meta.env.BASE_URL;
  // En el archivo único los datos van dentro de la propia página (scripts/archivo-unico.mjs).
  const dentroPagina = (id: string) => document.getElementById(id)?.textContent;
  const texto = dentroPagina('datos-pueblo'), b64 = dentroPagina('datos-terreno');
  const [json, bin] = texto && b64 ? [JSON.parse(texto) as Json, Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer] : await Promise.all([
    baja(`${base}${import.meta.env.SSR ? 'data/pueblo.json' : 'cocido/pueblo.json' + import.meta.env.MARCA}`).then((b) => JSON.parse(new TextDecoder().decode(b)) as Json),
    baja(`${base}data/terreno.bin${import.meta.env.SSR ? '' : import.meta.env.MARCA}`),
  ]);
  const rejilla = (m: MetaRejilla): Rejilla => ({ ...m, v: new Int16Array(bin, m.offset, m.nx * m.nz) });
  const c = json.terreno.casco, oc = json.terreno.colorCasco;
  return {
    ...json, casco: rejilla(c), entorno: rejilla(json.terreno.entorno),
    colorCasco: oc !== undefined ? new Uint8Array(bin, oc, c.nx * c.nz * 3) : undefined,
  };
}

export const cota = (r: Rejilla, i: number, j: number) => r.v[j * r.nx + i] / 10;

export function alturaRejilla(r: Rejilla, x: number, z: number, salto = 1): number | null {
  const paso = r.paso * salto;
  const u = (x - r.x0) / paso, w = (z - r.z0) / paso;
  const ni = Math.floor((r.nx - 1) / salto), nj = Math.floor((r.nz - 1) / salto);
  if (u < 0 || w < 0 || u > ni || w > nj) return null;
  const i = Math.min(Math.floor(u), ni - 1), j = Math.min(Math.floor(w), nj - 1);
  const fx = u - i, fz = w - j;
  const a = cota(r, i * salto, j * salto), b = cota(r, (i + 1) * salto, j * salto);
  const c = cota(r, i * salto, (j + 1) * salto), d = cota(r, (i + 1) * salto, (j + 1) * salto);
  return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}

export const SALTO_ENTORNO = 2;

export function alturaTerreno(d: Datos, x: number, z: number): number {
  return alturaRejilla(d.casco, x, z) ?? alturaRejilla(d.entorno, x, z, SALTO_ENTORNO) ?? 0;
}

export type SueloExtra = { x0: number; z0: number; x1: number; z1: number; dentro: (x: number, z: number) => boolean; y: (x: number, z: number) => number };
const EXTRA = new WeakMap<Datos, SueloExtra[]>();
export function registrarSuelo(d: Datos, s: SueloExtra, primero = false) {
  const l = EXTRA.get(d) ?? [];
  if (primero) l.unshift(s); else l.push(s);
  EXTRA.set(d, l);
}

export const suelosExtra = (d: Datos) => EXTRA.get(d) ?? [];

export function alturaSuelo(d: Datos, x: number, z: number): number {
  for (const s of EXTRA.get(d) ?? []) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && s.dentro(x, z)) return s.y(x, z);
  return alturaTerreno(d, x, z);
}

export function pares(p: number[]): [number, number][] {
  const r: [number, number][] = [];
  for (let k = 0; k < p.length; k += 2) r.push([p[k], p[k + 1]]);
  return r;
}

export function dentro(x: number, z: number, p: number[]): boolean {
  let s = false;
  for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
    const xa = p[a], za = p[a + 1], xb = p[b], zb = p[b + 1];
    if ((za > z) !== (zb > z) && x < ((xb - xa) * (z - za)) / (zb - za) + xa) s = !s;
  }
  return s;
}

export function caja(p: number[]) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let k = 0; k < p.length; k += 2) {
    x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]);
  }
  return { x0, x1, z0, z1 };
}

export function azar(semilla: string | number): number {
  let h = 2166136261;
  const s = String(semilla);
  for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
