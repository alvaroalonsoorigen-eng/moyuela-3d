/** Parcelas sin casa del repaso de diciembre de 2026: suelos, huertos, setos y la boca de bodega de Malta.
 *  Contornos de la foto aérea del IGN y del Catastro; la boca de cueva y el jardín, de las fotos del Catastro de 2015 (versiones/lecturas-26.md). */
import { Color, ShapeUtils, Vector2 } from 'three';
import { azar, dentro } from '../datos';
import { faldonCerrado } from './bordes';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { hojas } from './piezas';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], CEMENTO = '#b9b2a6', CLARO = '#c9c3b8';

/** Borde irregular de la hierba: hasta 35 cm hacia dentro, para que un prado no parezca una alfombra (de Huerta de Arriba 3D). */
/** Redondea las esquinas de un contorno (dos cortes de Chaikin). */
const redondea = (r: P2[], n = 2): P2[] => n ? redondea(r.flatMap((a, k): P2[] => { const b = r[(k + 1) % r.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), n - 1) : r;
function deshilacha(r: P2[]): P2[] {
  let area = 0; r.forEach((a, k) => { const b = r[(k + 1) % r.length]; area += a[0] * b[1] - b[0] * a[1]; });
  const g = area > 0 ? 1 : -1;
  return r.flatMap((a, k) => { const b = r[(k + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1, n = Math.max(1, Math.round(L / 0.8)); return Array.from({ length: n }, (_, i): P2 => { const o = i ? 0.35 * azar(a[0] * 7 + i * 3 + a[1]) : 0; return [a[0] + (ex * i) / n - (ez / L) * g * o, a[1] + (ez * i) / n + (ex / L) * g * o]; }); });
}
/** Suelos de obra: también quitan las matas de encima (Matas.tsx). */
export const SUELOS: { p: number[]; c: string; mat: number; sobre: number; bordillo?: boolean; junta?: number; prado?: boolean; suave?: boolean }[] = [
  // Patio de 4453507, tras la tapia de la puerta azul
  { p: [68, -56, 70.95, -59.9, 73.4, -62.9, 77.4, -59.8, 74.6, -58, 74.5, -54.1], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13, junta: 2.5 },
  // Terraza de 4451105, entre la nave y la cochera
  { p: [19.8, 193.9, 22, 195.7, 20.6, 199.3, 24.2, 201, 25.9, 197.9, 27.5, 194.3, 25.2, 193.1, 20.2, 190.6], c: CLARO, mat: MAT.hormigon, sobre: 0.14, junta: 2 },
  // Patio de 4451107
  { p: [7.5, 209.2, 10.2, 210.1, 15.8, 212.6, 13.1, 215.8, 6.3, 213.6], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13 },
  // Patio de 4353712
  { p: [11.9, 46.1, 15.3, 44.1, 18.6, 41.5, 23.8, 46.5, 17.9, 53, 14.6, 49.3], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13, junta: 3 },
  // Patio de 4652904: la mitad de la nave blanca
  { p: [242.6, 59.4, 247.9, 58.4, 248.6, 65.8, 243.9, 67.6], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13 },
  // Patio de 4550319
  { p: [98.2, 201.7, 102.5, 205.2, 98, 212.4, 94.2, 208.9], c: CLARO, mat: MAT.hormigon, sobre: 0.13 },
  // Patio de 4248702: la banda de cemento junto a la calle
  { p: [-14, 268.9, -11.8, 269.2, -12.2, 275.3, -14.5, 275], c: CEMENTO, mat: MAT.hormigon, sobre: 0.13 },
  // Explanada de hormigón de 0015052, hecha entre los vuelos de 2018 y 2021
  { p: [-77, 17.4, -55, 39.6, -55.8, 41.2, -70, 40.2, -76.3, 34.2, -83.6, 28.2], c: CLARO, mat: MAT.hormigon, sobre: 0.24, bordillo: true, junta: 5 },
  // Isleta de cemento de Las Liebres (4552501), con su franja de plantas
  { p: [185, 11.5, 181.8, 8.3, 179, 5, 177.1, 2.3, 176.6, 0.6, 177.1, -1.1, 178.4, -1.4, 180, -1.1, 183.7, 1.6, 189.3, 5.8, 191.3, 7.6], c: CLARO, mat: MAT.hormigon, sobre: 0.3, bordillo: true, junta: 3 },
  // Camino de hormigón, del aparcamiento a la explanada
  { p: [72.02, 507.42, 70.38, 513.59, 67.96, 522.69, 65.74, 530.8, 64.24, 540.79, 61.84, 548.12, 59.46, 554.21, 58.41, 559.41, 57.02, 563.33, 63.38, 563.97, 62.79, 559.89, 62.94, 555.09, 64.96, 549.18, 67.36, 541.51, 69.06, 531.5, 71.24, 523.61, 74.02, 514.71, 76.38, 508.88], c: '#cfc9bd', mat: MAT.hormigon, sobre: 0.15, junta: 4 },
  // Los dos ramales de hormigón que bajan de la carretera
  { p: [62.85, 464.58, 65.04, 473.54, 68.35, 487.54, 71.23, 499.5, 72.52, 508.89, 76.08, 508.41, 74.77, 498.8, 71.65, 486.76, 68.56, 472.76, 66.95, 463.72], c: '#cfc9bd', mat: MAT.hormigon, sobre: 0.142, junta: 4 },
  { p: [75.6, 466.66, 75.4, 474.24, 77.01, 485.3, 77.6, 494.06, 76.06, 500.74, 73.1, 508.09, 76.1, 509.21, 78.74, 501.56, 80.4, 494.24, 79.79, 485.0, 78.2, 474.06, 78.8, 466.84], c: '#cfc9bd', mat: MAT.hormigon, sobre: 0.158, junta: 4 },
  // Aparcamiento de hormigón claro
  { p: [74.0, 511.75, 83.5, 511.65, 81.6, 522.15, 80.0, 531.35, 70.0, 531.15, 72.2, 520.15], c: '#e2dfd7', mat: MAT.hormigon, sobre: 0.166, junta: 5 },
  // Explanada de hormigón ante la tapia blanca
  { p: [56.0, 562.35, 62.4, 561.95, 63.6, 566.85, 66.2, 570.55, 68.8, 572.45, 65.8, 574.15, 61.6, 576.05, 53.8, 579.45, 55.0, 572.15], c: '#c4beb2', mat: MAT.hormigon, sobre: 0.134, junta: 4 },
  // Cementerio: paseo desde la puerta
  { p: [65.42, 573.09, 66.81, 575.4, 68.31, 578.21, 71.4, 583.95, 74.39, 590.14, 77.39, 596.55, 80.28, 601.91, 82.81, 607.05, 84.21, 610.65, 86.73, 615.88, 88.71, 619.96, 91.62, 624.06, 94.36, 632.04, 98.99, 640.19, 102.47, 646.56, 104.71, 652.05, 106.43, 655.91, 107.97, 655.19, 106.09, 651.45, 103.73, 645.94, 100.21, 639.51, 95.64, 631.46, 92.98, 623.44, 90.09, 619.14, 88.07, 615.22, 85.59, 610.05, 84.19, 606.45, 81.72, 601.19, 79.01, 595.75, 76.01, 589.36, 73.0, 583.15, 70.09, 577.29, 68.59, 574.5, 67.78, 572.01], c: '#d6c8b0', mat: MAT.hormigon, sobre: 0.152 },
  // Cementerio: placita del final
  { p: [105.6, 655.55, 109.2, 654.35, 113.2, 655.95, 115.2, 659.75, 111.8, 662.15, 111.2, 665.15, 107.8, 662.75, 103.0, 660.55, 102.2, 658.15], c: '#dacdb7', mat: MAT.hormigon, sobre: 0.16 },
  // Cementerio: paso ante los bloques del oeste y su ramal al paseo
  { p: [60.79, 585.93, 64.38, 594.3, 66.97, 602.88, 67.83, 602.62, 65.22, 594.0, 61.61, 585.57], c: '#cdc0ab', mat: MAT.hormigon, sobre: 0.13 },
  { p: [65.75, 594.18, 70.35, 592.57, 75.35, 590.77, 75.05, 589.93, 70.05, 591.73, 65.45, 593.32], c: '#cdc0ab', mat: MAT.hormigon, sobre: 0.14 },
  // Huerto de 4353701: tierra labrada
  { p: [-73, -13.5, -61.5, -19.8, -54.6, -13.2, -64.8, 0, -73.8, -4], c: '#8f7555', mat: MAT.enfoscado, sobre: 0.155 },
  // Huerto de 4353720: las dos hojas labradas, a los lados de la nave
  { p: [-67.5, -0.6, -61.5, -8, -56, -14, -52, -8, -54.8, -1.2, -58, 1.6, -62.5, 1.6], c: '#94795a', mat: MAT.enfoscado, sobre: 0.15 },
  { p: [-57, 6.4, -52, 3.4, -49.6, 4.4, -42.2, -3.4, -38.6, -2.4, -36.6, 4, -38.8, 9.4, -44.6, 18.4, -51, 12.8, -57.4, 9], c: '#947757', mat: MAT.enfoscado, sobre: 0.15 },
  // Huerto al norte de 4454812, al otro lado del camino
  { p: [1.5, -124, 6, -129.5, 12, -133.5, 17, -131.5, 27.5, -128.5, 27, -124, 19, -118.6, 14.5, -117.6, 5.5, -121.5], c: '#7f7350', mat: MAT.enfoscado, sobre: 0.15 },
  // Huerto pequeño entre 4550310 y 4550314
  { p: [139, 225.2, 146.2, 219.8, 148.6, 218.6, 154.3, 225, 145.2, 232, 142, 229.4], c: '#94795a', mat: MAT.enfoscado, sobre: 0.15 },
  // Rincón plantado de 4451701, junto a la calle
  { p: [86.4, 191, 90.7, 187.7, 93, 190.2, 88.6, 193.4], c: '#7d6a4c', mat: MAT.enfoscado, sobre: 0.13 },
  // Jardín de 2100149: césped a los dos lados del camino de losas
  { p: [-237.4, 46, -228.8, 38.9, -225.9, 41, -233.7, 48.6], c: '#5c6838', mat: MAT.hierba, sobre: 0.12 },
  { p: [-224.6, 41.9, -220.2, 44.9, -225.6, 53, -231.9, 49.6], c: '#5c6838', mat: MAT.hierba, sobre: 0.12 },
  { p: [-233.5, 48.7, -225.7, 41.1, -224.7, 41.8, -232.1, 49.5], c: '#b5a68c', mat: MAT.losa, sobre: 0.13 },
  // Césped de las piscinas y la calva de tierra de alrededor del toldo (foto aérea)
  { p: [-70.2, -148.6, -66.5, -145.3, -61.5, -140.8, -50, -133, -38.8, -124.8, -36.2, -121.4, -41, -114.6, -48, -106.3, -55.6, -97, -62.4, -88.6, -67.5, -92.8, -73.6, -98.4, -72, -103.2, -77.4, -109, -82, -107.4, -84, -106.4, -90.6, -113.6, -93.4, -118, -87.6, -126, -82, -133.6, -78, -139.6, -75, -145.6], c: '#464f2f', mat: MAT.hierba, sobre: 0.07 },
  { p: [-73.6, -135.4, -72, -137.4, -69.4, -138.4, -66, -138, -63.6, -137, -63, -134.2, -64.2, -131.4, -66, -129.8, -69, -127.6, -71, -129, -72, -132], c: '#a5815d', mat: MAT.enfoscado, sobre: 0.1 },
  // Bancales y cuadros verdes del huerto del río, y cunetas de hierba de la carretera (foto aérea de agosto de 2024)
  { p: [12.4, -157.6, 15, -157.9, 19.2, -156.8, 24.6, -151.8, 21.8, -149, 11.2, -151.6, 10.8, -153.6], c: '#33451f', mat: MAT.hierba, sobre: 0.12, prado: true },
  { p: [9.6, -150.2, 20.6, -147.6, 20, -143.6, 9.8, -147.8], c: '#364822', mat: MAT.hierba, sobre: 0.12, prado: true },
  { p: [3.6, -137.4, 5.4, -139.8, 14.4, -136.2, 12.8, -132.6], c: '#3f4a2a', mat: MAT.hierba, sobre: 0.12, prado: true },
  { p: [-3.4, -123.8, -1, -127, 0.6, -126.4, 4, -120.6, 2.6, -118.8, -1.8, -119.6], c: '#3b4727', mat: MAT.hierba, sobre: 0.12, prado: true },
  { p: [6.2, -119.6, 8.4, -120.8, 14.6, -117, 13.6, -115.6, 8.2, -116.4], c: '#31431f', mat: MAT.hierba, sobre: 0.12, prado: true },
  { p: [-144.3, -231, -141.2, -231, -140.8, -211.8, -143.9, -211.4], c: '#434d2c', mat: MAT.hierba, sobre: 0.07, prado: true },
  { p: [-150.2, -65, -146.2, -65, -144.4, -53.4, -150.3, -52.4], c: '#404b2a', mat: MAT.hierba, sobre: 0.07, prado: true },
  // Tierra de los dos macizos entre la carretera y 4450201
  { p: [26.5, 240.2, 29.1, 240.2, 28.8, 244.3, 26.3, 244.3], c: '#7d6a50', mat: MAT.tierra, sobre: 0.2 },
  { p: [25.9, 245.9, 28.4, 245.9, 29.4, 256.4, 27, 256.4], c: '#7d6a50', mat: MAT.tierra, sobre: 0.2 },
  // Alcorques de tierra al pie de dos árboles que la foto aérea sitúa en la zona pavimentada (medida estimada)
  { p: [45.5, 40.1, 46.5, 40.1, 46.5, 41.1, 45.5, 41.1], c: '#8a7355', mat: MAT.tierra, sobre: 0.17 },
  { p: [-130.3, -110.8, -129.1, -110.8, -129.1, -109.6, -130.3, -109.6], c: '#8a7355', mat: MAT.tierra, sobre: 0.17 },
  { p: [49.1, 153.8, 50.7, 153.8, 50.7, 155.4, 49.1, 155.4], c: '#8a7355', mat: MAT.tierra, sobre: 0.17 },
  // Rodales de tierra bajo dos grupos de árboles que la foto aérea muestra y el pavimento del mapa pisaba
  { p: [-34, 156.6, -30.6, 151.6, -26.4, 149.4, -23.6, 150.6, -26.2, 156, -27.4, 158.6, -30, 160.4, -33, 159.6], c: '#94805f', mat: MAT.tierra, sobre: 0.17 },
  { p: [156.2, -8, 160.5, -8.8, 164.5, -6.8, 161.2, -3.6, 158.5, -5], c: '#94805f', mat: MAT.tierra, sobre: 0.17 },
  // Suelo de la pérgola del parque y pavimento rojo entre los dos vasos y el bar de las piscinas
  { p: [-16.7, -168.6, -12.6, -168.6, -12.6, -147.6, -16.7, -147.6], c: '#b9a08c', mat: MAT.baldosa, sobre: 0.17 },
  { p: [-69.5, -117.5, -66.3, -111.5, -70, -106.4, -66, -102.7, -71.5, -99.5, -73.9, -98.3, -77.3, -94.3, -85.8, -101.6, -82.4, -105.5, -79.8, -108.6, -76, -110], c: '#b0776b', mat: MAT.adoquin, sobre: 0.13 },
  // Plazoleta clara donde la pista cruza la rambla: contorno de la foto aérea, en curva suave; en la imagen parece hormigón
  { p: [-126, 68.9, -123.5, 68, -119.8, 69.4, -117.6, 74.4, -115, 81, -112, 87.6, -115.6, 89.4, -119.2, 90, -121.6, 86.4, -124.8, 84.6, -129.4, 85.2, -131.6, 83.2, -127, 80.4, -126, 77.6, -127, 76.4, -126.2, 74], c: CLARO, mat: MAT.hormigon, sobre: 0.14, suave: true },
  // Losa de hormigón al este de la nave 2200082
  { p: [-357.4, 5.6, -352.8, 3.2, -349.6, 8.8, -353.6, 11.4], c: CLARO, mat: MAT.hormigon, sobre: 0.13 },
];

const pares = (l: number[]) => Array.from({ length: l.length / 2 }, (_, k): P2 => [l[k * 2], l[k * 2 + 1]]);
const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };

/** Suelo de contorno cerrado que sigue el terreno, en paños de `C` metros; con junta, cada paño lleva su tono. */
function firme(m: Malla, suelo: Suelo, r: P2[], sobre: number, mat: number, c: string, recto: boolean, junta = 0) {
  faldonCerrado(m, r, suelo, sobre, c, mat, recto);
  const C = junta || 2;
  m.con(mat, () => { for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
      for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const q = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false), tono = matiz(c, junta ? azar(i * 7 + j * 31) : 0.5, 0.05);
        for (let k = 1; k + 1 < q.length; k++) m.tri(...([q[0], q[k], q[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), tono, ARRIBA); } } } });
}

/** Roca de la bodega de Malta (0015088): sale de la boca encalada y se hunde en la ladera. */
function roca(m: Malla, suelo: Suelo) {
  // Contorno del Catastro: ancho de la boca (u) y fondo (v).
  const A: P2 = [-15.55, 218.6], B: P2 = [-11.85, 220.75], F: P2 = [4.4, -7.9], N = 8, K = 12;
  const y0 = Math.max(suelo(...A), suelo(...B)) + 2.75;
  const p = (i: number, j: number): V3 => { const u = i / N, v = j / K, x = A[0] + (B[0] - A[0]) * u + F[0] * v, z = A[1] + (B[1] - A[1]) * u + F[1] * v, s = suelo(x, z), r = (azar(i * 3.1 + j * 7.7) - 0.5) * 0.45;
    return [x, j === K ? s - 0.1 : s + Math.max(0.05, (y0 - s) * (1 - Math.pow(v, 1.7)) + r), z]; };
  const tono = (k: number, a: string) => matiz(a, azar(k), 0.14);
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) m.con(j < 2 ? MAT.piedra : MAT.tierra, () => m.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), tono(i * 13 + j, j < 2 ? '#c39a6c' : '#b39a74'), ARRIBA));
  // Costados y frente de roca hasta el suelo.
  m.con(MAT.piedra, () => {
    // Estratos de arenisca: cinco tongadas con salientes desiguales.
    const F5 = 5, CAPAS = ['#b98a5e', '#c79a6a', '#a97a50', '#c9a577', '#b58c60'];
    const e = (q: V3, t: number, n: V3): V3 => { const s = suelo(q[0], q[2]) - 0.4, d = t === 0 || t === F5 ? 0 : (azar(Math.round(q[0] * 9) + t * 5.3 + Math.round(q[2] * 9)) - 0.25) * 0.34; return [q[0] + n[0] * d, s + ((q[1] - s) * t) / F5, q[2] + n[2] * d]; };
    const lado = (a: V3, b: V3, n: V3, k: number) => { for (let h = 0; h < F5; h++) m.quad(e(a, h, n), e(b, h, n), e(b, h + 1, n), e(a, h + 1, n), tono(k + h * 5, CAPAS[h]), n); };
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    for (let j = 0; j < K; j++) { lado(p(0, j), p(0, j + 1), [-u[0], 0, -u[1]], j); lado(p(N, j), p(N, j + 1), [u[0], 0, u[1]], j + 40); }
    for (let i = 0; i < N; i++) lado(p(i, 0), p(i + 1, 0), [-u[1], 0, u[0]], i + 80);
  });
  // Pasto seco de la coronación.
  m.con(MAT.hoja, () => hojas(m, 260, 88, 0.3, ['#a8955f', '#9b8a58', '#b8a66e', '#7f7a4a'], (a, b) => { const q = p(Math.floor(a * N), 1 + Math.floor(b * (K - 3))); return { p: [q[0] + azar(a * 99) * 0.4, q[1] + 0.03, q[2] - azar(b * 77) * 0.5], n: [0.2, 1, 0.1] }; }));
}

// Huertos pequeños del vuelo de 2021 y de la aérea de 2024: [x0, z0, x1, z1, ancho, alto] de cada hilera que se ve en verde
const HILERAS = [
    // 4353701: siete hileras en la dirección del vuelo de 2021
    ...Array.from({ length: 7 }, (_, k) => [-60.6 + k * 0.95, -18.2 + k * 0.95, -69.6 + k * 0.95, -7.4 + k * 0.95, 0.55, 0.45]),
    // 4353720, al oeste de la nave: el cuadro verde y los surcos largos
    [-68.2, -4.6, -65.2, -8.2, 1.3, 0.4], [-67.6, -2.8, -63.8, -7.6, 1.3, 0.4], [-66.8, -1.2, -62.8, -6.4, 1.3, 0.4], [-61.2, -4.6, -56.4, -11.2, 0.5, 0.35], [-59.6, 0.6, -53.8, -6.2, 0.5, 0.35],
    // 4353720, al este de la nave
    [-50.4, 11.4, -41.2, 0, 0.6, 0.45], [-45.6, 16.4, -38.2, 4.2, 0.9, 0.6], [-44, 17.2, -39.4, 9.6, 0.6, 0.45],
    // Norte de 4454812
    [12.8, -126, 21.8, -120.2, 0.7, 0.45], [11.8, -124.2, 20.4, -119.2, 0.7, 0.45], [11, -122.4, 17.8, -118.6, 0.7, 0.45], [14.4, -127, 23.6, -121.4, 0.7, 0.45], [17.4, -130.4, 26.2, -127, 0.8, 0.45], [7.2, -129.6, 11.6, -126.6, 0.8, 0.45],
    // Huerto del río: caballones de los cuadros del norte y del este
    [7.6, -144.8, 18.6, -140.2, 0.5, 0.35], [6.6, -142.2, 17, -137.2, 0.7, 0.45], [6.2, -140.8, 15.8, -136.4, 0.7, 0.45], [4, -135.6, 11, -131.8, 0.6, 0.4], [16.4, -128, 25, -124, 0.6, 0.4],
    // Huerto oeste, entre las naves 200105 y 200058
    [-284, -134.4, -276, -131.6, 0.5, 0.35], [-284.6, -132.6, -277, -129.8, 0.5, 0.35], [-275, -144, -265.6, -140.2, 0.6, 0.4],
    // Entre 4550310 y 4550314
    [140.4, 225.4, 143.2, 229, 0.9, 0.5], [141.8, 224.2, 144.8, 227.8, 0.9, 0.5], [143.2, 223, 146.4, 226.6, 0.7, 0.45], [145.2, 221.4, 148.2, 225.2, 0.5, 0.35],
    // 4451701
    [87.6, 191.4, 91, 188.8, 1, 0.7], [88.8, 192.6, 92, 190.2, 1, 0.7],
  ];
/** Macizos bajos entre la carretera y 4450201: [x0, z0, x1, z1, ancho, alza sobre el suelo]; el tercero es la isleta de Las Liebres. */
const MACIZOS = [[27.8, 240.4, 27.6, 244.2, 2.4], [27.2, 246, 28.2, 256, 2.4], [178.3, 1.2, 183.2, 7.6, 0.9, 0.25]];
/** Plantas bajas en matas de hoja menuda: [x, z, valor, alza]. 0,6 más la talla en centésimas para hortaliza; 0,8 para macizo (las lee matasMoyuela.ts). */
export function plantas(): number[][] {
  const o: number[][] = [];
  const fila = (a: number[], sep: number, v: (t: number) => number, alza = 0) => { const L = Math.hypot(a[2] - a[0], a[3] - a[1]), ux = (a[2] - a[0]) / L, uz = (a[3] - a[1]) / L, n = Math.max(1, Math.round(a[4] / 0.6)); for (let j = 0; j < n; j++) for (let s = sep / 2; s < L; s += sep) { const t = azar(s * 7.7 + a[0] + j * 3.1), q = n > 1 ? ((j + 0.5) / n - 0.5) * a[4] : 0, w = s + (t - 0.5) * sep * 0.5, k = q + (azar(s * 3.3 + a[1] + j) - 0.5) * 0.14; if (t > 0.07) o.push([a[0] + ux * w - uz * k, a[1] + uz * w + ux * k, v(t), alza]); } };
  for (const h of HILERAS) fila(h, 0.42, () => 0.6 + h[5] * 0.1);
  for (const h of MACIZOS) fila(h, 0.5, () => 0.8, h[5] ?? 0);
  return o;
}

/** Prado suelto en el campo: la hierba se funde con la tierra en un borde irregular, sin canto ni línea recta. */
function prado(m: Malla, suelo: Suelo, r: P2[], sobre: number, c: string) {
  const T = '#a89c80', C = 0.8, xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const orilla = (x: number, z: number) => { let o = 1e9; r.forEach((a, k) => { const b = r[(k + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); o = Math.min(o, Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z)); }); return dentro(x, z, r.flat()) ? o : -o; };
  // De 0 (tierra, hundido) a 1 (hierba): el ancho del borde cambia con ondas cortas.
  const f = (x: number, z: number) => { const q = (orilla(x, z) + 0.55 * Math.sin(x * 1.9 + Math.sin(z * 1.3) * 1.7) + 0.4 * Math.sin(z * 2.7 + x * 0.8)) / 1.5, t = Math.max(0, Math.min(1, q)); return t * t * (3 - 2 * t); };
  const x0 = Math.min(...xs) - C, z0 = Math.min(...zs) - C, nx = Math.ceil((Math.max(...xs) + C - x0) / C), nz = Math.ceil((Math.max(...zs) + C - z0) / C);
  const v = (i: number, j: number) => { const x = x0 + i * C, z = z0 + j * C, k = f(x, z); return { k, p: [x, suelo(x, z) - 0.08 + (sobre + 0.08) * Math.min(1, k * 2.2), z] as V3, c: '#' + new Color(T).lerp(new Color(c), k * (0.86 + 0.14 * azar(i * 7 + j * 13))).getHexString() }; };
  m.con(MAT.hierba, () => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = v(i, j), b = v(i + 1, j), e = v(i + 1, j + 1), g = v(i, j + 1); if (!(a.k || b.k || e.k || g.k)) continue; m.triC(a.p, b.p, e.p, a.c, b.c, e.c, ARRIBA); m.triC(a.p, e.p, g.p, a.c, e.c, g.c, ARRIBA); } });
}

export function parcelas26(suelo: Suelo, m: Malla) {
  for (const s of SUELOS) if (s.prado) prado(m, suelo, pares(s.p) as P2[], s.sobre, s.c); else firme(m, suelo, s.mat === MAT.hierba || (s.mat === MAT.enfoscado && s.sobre >= 0.15) ? deshilacha(pares(s.p) as P2[]) : s.suave ? deshilacha(redondea(pares(s.p) as P2[])) : pares(s.p), s.sobre, s.mat, s.c, !!s.bordillo, s.junta);
  // Plantas de la isleta de Las Liebres
  m.con(MAT.tierra, () => { const q = (x: number, z: number): V3 => [x, suelo(x, z) + 0.33, z]; m.quad(q(177.8, 1.6), q(178.8, 0.8), q(183.7, 7.2), q(182.7, 8), '#8a7252', ARRIBA); });
  roca(m, suelo);
}
