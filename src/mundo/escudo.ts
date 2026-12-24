/** Escudo de Moyuela a base de polígonos planos, según data/raw/escudo-original.png (Anenja, Wikimedia Commons, CC BY-SA 3.0).
 *  Medidas en anchos de escudo: x de -0,5 a 0,5; y desde la punta (0) hasta la cruz de la corona (1,95). */
type P2 = [number, number];
const ORO = '#e0b50c', AZUL = '#0c6cb4', VERDE = '#0a8a4a', ROJO = '#d81f28', PLATA = '#e6e7ea', NEGRO = '#141414';

/** `pinta` recibe cada polígono, su orden de delante a atrás (0 es el fondo) y su color. */
export function escudo(pinta: (q: P2[], capa: number, c: string) => void) {
  const px = (v: number[]): P2[] => { const o: P2[] = []; for (let k = 0; k < v.length; k += 2) o.push([(v[k] - 478) / 870, (1700 - v[k + 1]) / 870]); return o; };
  const p = (capa: number, c: string, ...v: number[]) => pinta(px(v), capa, c), r = (capa: number, c: string, x0: number, y0: number, x1: number, y1: number) => p(capa, c, x0, y0, x1, y0, x1, y1, x0, y1);
  const disco = (capa: number, c: string, x: number, y: number, a: number, b = a, n = 10) => { const v: number[] = []; for (let k = 0; k < n; k++) v.push(x + Math.cos((k / n) * 6.2832) * a, y + Math.sin((k / n) * 6.2832) * b); p(capa, c, ...v); };
  // campo: contorno negro y cuarteles
  p(0, NEGRO, 32, 628, 924, 628, 924, 1562, 902, 1612, 860, 1640, 556, 1644, 505, 1668, 478, 1700, 451, 1668, 400, 1644, 96, 1640, 54, 1612, 32, 1562);
  r(1, AZUL, 45, 641, 476, 1141); r(1, VERDE, 480, 641, 911, 1141);
  p(1, ROJO, 480, 1145, 911, 1145, 911, 1560, 890, 1605, 850, 1630, 552, 1632, 505, 1655, 480, 1685); p(1, ORO, 45, 1145, 476, 1145, 476, 1685, 451, 1655, 404, 1632, 106, 1630, 66, 1605, 45, 1560);
  // barras de Aragón
  for (const [a, b] of [[93, 142], [188, 236], [283, 331], [377, 426]]) p(2, ROJO, a, 1145, b, 1145, b, b > 420 ? 1637 : 1631, a, a < 100 ? 1624 : 1631);
  // castillo sobre su peña, con la bandera de San Jorge
  p(2, PLATA, 72, 1141, 84, 1105, 112, 1060, 180, 1042, 330, 1042, 405, 1048, 435, 1105, 450, 1141);
  r(3, ORO, 114, 972, 406, 1062); for (let k = 0; k < 7; k++) r(3, ORO, 114 + k * 44, 960, 142 + k * 44, 973); p(3, ORO, 114, 972, 190, 870, 330, 870, 406, 972); r(4, PLATA, 190, 938, 330, 970);
  r(4, ORO, 208, 765, 312, 940); r(4, ORO, 196, 740, 324, 768); for (let k = 0; k < 5; k++) r(4, ORO, 196 + k * 27, 728, 212 + k * 27, 741);
  for (const y of [800, 845, 1000, 1028]) r(5, '#8d6f08', y > 900 ? 116 : 210, y, y > 900 ? 404 : 310, y + 4);
  p(5, ROJO, 243, 940, 243, 895, 260, 878, 277, 895, 277, 940); r(5, ROJO, 218, 782, 231, 806); r(5, ROJO, 289, 782, 302, 806);
  r(3, PLATA, 257, 652, 263, 730); p(3, PLATA, 263, 660, 343, 662, 343, 708, 263, 706); r(4, ROJO, 263, 679, 343, 690); r(4, ROJO, 296, 661, 307, 707);
  // cruz procesional y cuatro crucetas
  r(2, PLATA, 652, 780, 742, 870); r(3, PLATA, 682, 730, 712, 992); r(3, PLATA, 605, 811, 790, 840); p(3, PLATA, 676, 730, 697, 704, 718, 730); p(3, PLATA, 605, 806, 579, 825, 605, 845); p(3, PLATA, 790, 806, 814, 825, 790, 845); disco(4, NEGRO, 697, 826, 29); disco(5, PLATA, 697, 826, 25); r(6, NEGRO, 681, 820, 713, 832); r(6, NEGRO, 691, 810, 703, 842);
  r(3, NEGRO, 652, 988, 742, 1021); r(3, PLATA, 671, 1021, 723, 1057); r(3, NEGRO, 663, 1055, 731, 1064); r(3, PLATA, 680, 1064, 714, 1092); r(3, NEGRO, 690, 1092, 704, 1120);
  for (const [x, y] of [[560, 716], [833, 716], [560, 1064], [833, 1064]]) { r(2, PLATA, x - 13, y - 40, x + 13, y + 40); r(3, PLATA, x - 40, y - 13, x + 40, y + 13); r(4, NEGRO, x - 3, y - 14, x + 3, y + 14); r(4, NEGRO, x - 9, y - 7, x + 9, y - 1); }
  // peña con el gallo
  p(2, PLATA, 500, 1453, 595, 1333, 616, 1353, 651, 1301, 663, 1314, 699, 1280, 733, 1290, 760, 1254, 779, 1298, 806, 1323, 835, 1355, 846, 1346, 852, 1385, 891, 1420, 891, 1448, 840, 1490, 798, 1505, 697, 1543, 638, 1499, 560, 1476);
  p(3, NEGRO, 690, 1362, 712, 1362, 716, 1408, 742, 1412, 742, 1385, 765, 1368, 788, 1364, 796, 1404, 778, 1440, 748, 1470, 712, 1455, 678, 1425, 676, 1400, 684, 1390, 678, 1368); r(3, NEGRO, 703, 1450, 709, 1484); r(3, NEGRO, 733, 1462, 739, 1494); r(4, ROJO, 690, 1354, 712, 1364);
  // corona real: forro, aro con piedras, florones y diadema
  p(1, ROJO, 160, 560, 90, 380, 110, 300, 260, 235, 478, 196, 700, 235, 850, 300, 870, 380, 800, 560);
  p(2, ORO, 125, 545, 300, 495, 478, 487, 660, 495, 835, 545, 808, 632, 152, 632); r(3, ROJO, 440, 522, 520, 560); for (const x of [347, 613]) disco(3, PLATA, x, 543, 20); for (const x of [243, 717]) p(3, VERDE, x - 30, 553, x, 530, x + 30, 553, x, 576); p(3, ROJO, 190, 622, 478, 600, 770, 622, 478, 632);
  for (const x of [478, 200, 756]) { p(3, ORO, x, 230, x + 34, 300, x + 100, 365, x + 60, 420, x + 24, 470, x - 24, 470, x - 60, 420, x - 100, 365, x - 34, 300); disco(4, PLATA, x, 372, 22); }
  p(3, ORO, 20, 325, 70, 350, 140, 500, 118, 530, 60, 440); p(3, ORO, 936, 325, 886, 350, 816, 500, 838, 530, 896, 440); for (const x of [330, 628]) { disco(3, PLATA, x, 394, 20); r(2, ORO, x - 6, 410, x + 6, 495); }
  for (const g of [-1, 1]) { const X = (v: number) => 478 + g * v; p(2, ORO, X(20), 100, X(60), 120, X(300), 195, X(440), 262, X(445), 330, X(395), 330, X(390), 285, X(280), 230, X(40), 150); for (const [a, b] of [[50, 122], [118, 152], [190, 178], [264, 205], [339, 200], [396, 225], [440, 264]]) disco(3, PLATA, X(a), b, 19, 19, 8); }
  r(3, ORO, 462, 110, 494, 240); disco(3, AZUL, 478, 92, 38); r(4, ORO, 440, 84, 518, 98); r(4, ORO, 473, 0, 483, 60); r(4, ORO, 461, 14, 497, 25);
}
