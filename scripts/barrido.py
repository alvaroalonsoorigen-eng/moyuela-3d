"""Barrido de parcelas: escribe data/raw/sv-6.json con las fachadas, tapias, solares y árboles que faltaban.
Fuentes: foto de fachada del Catastro (2015) y foto aérea del IGN. Cada ficha se ancla a una arista de la planta (id, número de arista)."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = '50180A0'
base = json.load(open(R + '/versiones/antes-barrido/pueblo-laderas.json')); E = {e['id']: e['p'] for e in base['edificios']}
F, M, T = {}, [], []
def ar(i, k): p = E[i]; n = len(p); return [p[2 * k], p[2 * k + 1], p[(2 * k + 2) % n], p[(2 * k + 3) % n]]
def f(i, k, h, m, c, kk='#6a5a48', otras=(), **x):
    i += '' if '_part' in i else '_part1'; F[i] = dict(m=m, c=c, k=kk, **x)
    if k is not None: F[i].update(frente=ar(i, k), h=h)
    if otras: F[i]['otras'] = [{'h': b, 'frente': ar(i, a)} for a, b in otras]
def solar(i): F[i] = {'solar': True}
def muro(p, tipo, alto, color, n, remate='nada', porton='no', en=None, w=None, **x):
    M.append(dict(p=p, tipo=tipo, alto=alto, color=color, remate=remate, porton=porton, n=n, **({'porton_en': en, 'porton_w': w} if en else {}), **x))
MAM, TIE, GRI, BLO = '#a98d6c', '#b89a78', '#a09a90', '#b3aea4'
# Casco
solar('001501500XL75E_part2'); f('001501500XL75E_part1', 3, 'v P/_ _/_ V', 'r', '#c9c2b6', '#2f2f31', m2='l', c2='#b2917e', at=7.4, zc='piedra', zh=.6)
f('001505100XL75E_part4', 0, 'V@4.2:4.0 P@9.0:1.6 V@13.4:3.2', 'l', '#a9674c', '#8d9296', pt=2, at=4.1, no=0, vu=.15, kp='#4a3a32')
solar('001508800XL75E_part1'); muro(ar('001508800XL75E_part1', 0), 'encalada', 3.1, '#d3bfb2', 'boca de bodega cueva encalada, puerta de tablas en arco', 'piedras', 'arco', [-14, 220.1], 1.25, porton_h=2.1)
f('4353719XL7545C_part2', 3, 'V@1.8:1.6 P@4.6:.9 V@7.4:2.4 V@10.4:2.4', 'l', '#b99a86', '#5b4a40')
solar('4353719XL7545C_part1'); q = E['4353719XL7545C_part1']; muro([*q, q[0], q[1]], 'piedra', 1.3, GRI, 'balsa de piedra', 'losa')
f('4353721XL7545C', None, '', 'r', '#e6dfd2')
muro([14.8, 199.2, 18.2, 201.7], 'piedra', 2.3, TIE, 'tapia con puerta de tablas; lado según la foto aérea', 'teja', 'madera', [16.6, 200.5], 1.1)
muro([15.5, 101.2, 22.8, 104.9], 'piedra', 3, MAM, 'tapia alta de mampostería', 'piedras')
muro([40.9, 271.6, 40.7, 275.8], 'piedra', 1.9, MAM, 'tapia con portón de tablas en ruina; sitio del portón aproximado', 'piedras', 'madera', [40.8, 274.2], 2.2)
F['4450203XL7545A_part1'] = dict(m='m', c=MAM, k='#6a5a48', e='mal')
muro([65.7, 242.2, 73.5, 244.3, 80, 248], 'ladrillo', 2.4, '#a87c66', 'tapia con portón corredero de chapa gris', 'nada', 'gris', [77, 246.3], 4.2); f('4450901XL7545A', None, '', 'b', '#d5d2ca', '#8f9497')
muro([79.8, -13.7, 81.8, -12.1, 79.7, -9.7], 'piedra', 2.2, TIE, 'tapia de esquina con puerta de tablas', 'piedras', 'madera', [81.2, -12.6], 1)
solar('4550312XL7545B_part1'); T += [[140.3, 206.6, 3.3, 0], [138.4, 204.8, 2.8, 0], [142.2, 207.8, 2.6, 0]]
muro([147.8, 218, 154.5, 224.9], 'ladrillo', 2.2, '#a87c66', 'tapia de ladrillo con portón de chapa de dos hojas; lado según la foto aérea', 'nada', 'gris', [151, 221.3], 3.4)
muro([112.8, 241.4, 108.2, 262.1, 118.6, 267, 125.3, 264.6, 134.8, 256.8], 'piedra', 2, MAM, 'cerca del corral con portada de tablas; sitio de la portada aproximado', 'piedras', 'madera', [130, 260.7], 2.6); F['4550317XL7545B_part1'] = dict(m='m', c=MAM, k='#6a4a32', e='mal')
muro([105.7, 232, 118.3, 217, 126.5, 213.8], 'encalada', 2.2, BLO, 'tapia de bloque con portón largo de chapa; sitio del portón aproximado', 'nada', 'gris', [111, 225.7], 5)
muro([220.4, 43.1, 223.4, 41.8], 'piedra', 2.2, MAM, 'tapia con portón de tablas grises', 'piedras', 'madera', [221.9, 42.5], 2.1)
muro([223.4, 41.8, 226.4, 40.5], 'piedra', 1.8, MAM, 'la tapia sigue en el solar vecino (sombra en la foto aérea)', 'piedras')
f('4552814XL7545B_part2', None, '', 'r', '#d8c8b4')
muro([149, 10.7, 150.8, 9.6], 'piedra', 2.4, MAM, 'cierre con puerta metálica marrón', 'teja', 'madera', [149.9, 10.2], 1.1)
muro([149, 7.6, 150.8, 9.5, 153, 9.7, 158, 5.2], 'piedra', 2.2, MAM, 'tapia con puerta ocre estrecha', 'piedras', 'madera', [152, 9.6], .9)
muro([155.4, 14.2, 156.2, 18.4], 'piedra', 2.2, MAM, 'tapia con puerta metálica marrón', 'piedras', 'madera', [156, 17.3], 1)
muro([156.2, 18.4, 157.9, 22.2], 'encalada', 2.3, TIE, 'tapia revocada en tierra con puerta marrón', 'nada', 'madera', [157.1, 20.3], 1)
muro([192.5, 144, 191.5, 146, 191.7, 150.2, 193.4, 152.2], 'tapial', 2.3, TIE, 'tapia de adobe con portón de chapa', 'teja', 'gris', [191.6, 148], 3); F['4651306XL7545B_part1'] = dict(m='r', c=TIE, k='#8f9497', e='mal')
muro([221.4, 54.2, 225.3, 53.9], 'encalada', 2.1, BLO, 'tapia de bloque con puerta de tablas', 'nada', 'madera', [224.5, 54], .9)
muro([286.9, 48, 292.3, 48.9], 'encalada', 2.4, '#b5aea2', 'tapia revocada con puerta verde', 'nada', 'verde', [291.3, 48.7], 1)
muro([-219, -135.8, -215.1, -140.7], 'encalada', 2.3, BLO, 'portón de chapa galvanizada entre pilares de bloque', 'nada', 'gris', [-217, -138.2], 4)
muro([-141.2, -114.1, -124.7, -103.2], 'piedra', 1.5, MAM, 'tapia baja junto a la acera arbolada', 'piedras')
muro([-92.4, -158, -95.6, -151], 'encalada', 2.4, '#c9bfae', 'tapia revocada con zócalo y portón metálico', 'nada', 'gris', [-93.3, -156], 2.8)
muro([-105.5, -123, -98, -117], 'piedra', 2.6, MAM, 'pared de mampostería con puerta verde; sitio de la puerta aproximado', 'piedras', 'verde', [-104, -121.8], 1); F['4354420XL7545C_part1'] = dict(m='m', c=MAM, k='#3f6e3e')
solar('4454802XL7545C_part1'); F['4553601XL7545D_part1'] = dict(m='m', c=MAM, k='#6a5a48', e='ruina'); T += [[152.3, -41.6, 3.2, 0]]
# Borde del pueblo
f(A + '2100156_part2', 2, '_ P@4.4:1.0/V@3.9:.8 V@6.8:1.3', 'r', '#ece8df', '#5a4636', rc='piedra', q=1, al='madera'); f(A + '2100158', 0, 'P@3.2:.9', 'm', MAM, '#6e2a2c', e='mal')
f(A + '2100266', 2, 'P@1.9:1.0', 'l', '#b28872', '#2f2f31', [(1, 'R@1.3:1.0')], pt=2, zc='#a39d94', zh=.9, al='madera')
f(A + '2100268', 1, 'V@.9:.6 G@4.2:2.0/V@2.7:1.4 V@6:1.1', 'm', '#b09a78', '#8f9497', po='metal', kp='#5c4433', al='madera')
f(A + '2100031_part3', None, '', 'r', '#e8dcc8'); f(A + '2200112_part2', None, '', 'm', '#b7a184', al='madera')
f(A + '2200113', 3, 'G@1.9:2.6', 'r', '#a98a6c', '#8d9296', po='metal', gh=2.2); muro([-258.7, -96.2, -260.2, -92.9], 'encalada', 2.1, '#a98a6c', 'portón de chapa junto a la cochera', 'nada', 'gris', [-259.4, -94.6], 2.6)
f(A + '2200068', None, '', 'b', '#c9c5bb', tu='#c9c5bb'); muro([-237.5, -118.3, -229.1, -125.1], 'encalada', 1.9, BLO, 'tapia de bloque con portón marrón', 'nada', 'madera', [-234, -121.1], 4)
f(A + '2200100', None, '', 'b', '#eef0f0', tu='#8a6f45'); f(A + '2400069', 1, 'G@9.5:4', 'b', '#e6dcae', '#d9cfa2', tu='#8b4750', gh=4)
# Campo
f(A + '1900006_part1', 0, 'G@4.3:3.4', 'm', MAM, '#8c2f2c', po='metal', gh=2.6); f(A + '1900006_part2', 0, 'G@3:2.8', 'm', MAM, '#7d97a3', po='metal', gh=2.3)
f(A + '1900009', 3, 'G@2.1:3', 'r', '#a59a8b', '#8f9497', po='metal', gh=3.2); f(A + '1900113', None, '', 'r', '#94928d')
f(A + '2000003', 0, 'v v', 'l', '#aaa59b', '#6a5a48'); muro([-109, 187.6, -97, 182.4], 'encalada', 1.7, BLO, 'tapia de bloque ante la carretera'); muro([-93.4, 181, -84.6, 177.3], 'encalada', 1.7, BLO, 'tapia de bloque ante la carretera')
f(A + '2000031', 3, 'P@5.6:1.1', 'm', '#b08f66', '#7f8a86', pt=1); [f(A + '2000036_part' + str(k), None, '', 'm', MAM, e='mal') for k in (1, 2, 3)]
f(A + '2000067', None, '', 'r', '#d6b5a5', e='mal'); f(A + '2000125', None, '', 'l', '#b07a62'); f(A + '2000135', 1, 'V@2.2:1.1 V@6.6:1.1', 'l', '#dcd9d2', '#9fb4b8', kp='#b7c9cc')
f(A + '2100033', 1, 'G@4.9:3.6', 'b', '#b1a48f', '#9aa3a8', gh=3.8); f(A + '2100235', 0, 'G@4:3', 'b', '#aaa08e', '#8f9aa0', [(1, 'v@6:.6 v@16:.6')], gh=3.4)
f(A + '2200076', 2, 'G@10.2:4.8', 'b', '#d2cec4', '#7f8a92', gh=4); f(A + '1700099', None, '', 'l', '#a98468'); f(A + '1700135', 2, 'P@2.9:1.4', 'm', MAM, '#4a4038', c2='#c4a48c')
muro([-.4, -328, -.9, -318, -1.6, -305.6, -8, -303.2], 'piedra', 1.9, MAM, 'cerca de mampostería con portalón de tejadillo; sitio del portalón aproximado', 'piedras', 'madera', [-1.3, -311], 1.8); F[A + '1000025_part1'] = dict(m='m', c=MAM, k='#6a5a48')
f(A + '2200105', 4, 'G@1.9:3.1', 'r', '#b9a688', '#9aa3a8', [(5, 'v@14:.6')], po='metal', gh=3.6); f(A + '2200108', None, '', 'l', '#a6a198'); muro([-329.2, -128, -324, -138, -305.2, -131.2, -308.6, -123.4], 'encalada', 2, BLO, 'tapia de bloque de la nave')
f(A + '2300076', 3, 'G@6.2:3.4 V@11.5:1 V@15.5:1', 'b', '#c9c0ae', '#6f9a94', [(0, 'G@6.5:3.4')], gh=3); f(A + '2400051', None, '', 'b', '#cfc3ab')
f(A + '2400066', 2, 'G@4.6:4', 'b', '#bdb9b1', '#8a2f38', gh=4); f(A + '2400094_part1', None, '', 'm', MAM); f(A + '2400094_part2', 1, 'G@3.5:2.4', 'm', MAM, '#8f9497', po='metal', gh=3)
f(A + '2400101', None, '', 'l', '#c3b8ab'); f(A + '2400104', 3, 'G@3.5:3.4 G@9.5:3.4 V@20:1 V@23.5:1 G@30:4', 'b', '#cdc8bd', '#6f8aa0', gh=3.4)
f(A + '2400131', 2, 'G@6.5:5', 'b', '#bfb7a6', '#6f8aa0', [(1, 'V@3.5:.8 V@15:.8')], gh=4); f(A + '2400135_part1', None, '', 'b', '#b5ada0'); f(A + '2400135_part2', 0, 'G@2.6:2.2', 'm', '#b5a58e', '#8f9aa0', po='metal', gh=2.4)
f(A + '2400136', 5, 'P@2.4:1.1', 'm', '#8f7354', '#8fa6bb', [(0, 'v')]); f(A + '2400139', 7, 'G@6:3.2', 'b', '#d8ccb0', '#7f96aa', [(6, 'G@2.7:3')], gh=2.4)
f(A + '2500004', 2, 'G@5.6:2', 'r', '#b39c7c', '#8d8371', gh=2.3, e='mal'); f(A + '2500595', 2, 'G@2.6:3', 'm', MAM, '#4c332b', po='metal', gh=2.7)
[f(A + '1000053_part' + str(k), None, '', 'r', '#d8cbae') for k in (1, 2, 3)]; f(A + '1000058', None, '', 'b', '#c4b8a6')
# Casas y corrales que la foto deja detrás de su tapia, o sin foto: material y color creíbles (lo que asoma en la foto o en la aérea). Sin puertas ni ventanas: no se ve ninguna.
def lisa(ref, m, c, **x):
    for k in [k for k in E if k.startswith(ref)]:
        if k not in F: F[k] = dict(m=m, c=c, k='#6a5a48', **x)
for r_ in ('4451112', '4550323', '4154505'): lisa(r_, 'r', '#c6a985')
for r_ in ('4254701', '4354409', '4452106'): lisa(r_, 'r', '#dad4c8')
for r_ in ('4552506', '4553816', '4553817', '4553818', '4553819', '4652113', '4652603', '4550314', '4550322'): lisa(r_, 'm', MAM, e='mal')
for r_ in ('001500300', '4652202', '4453909', '4550325', '4550326', '002500200'): lisa(r_, 'r', '#bfa888')
# Solares y corrales sin edificio: solo los cierres que se ven en la foto aérea (sombra continua en el linde). Alto estimado por la sombra.
vis = 'cierre visto en la foto aérea; material y alto estimados'
muro([89.6, 266.2, 99, 275, 85.8, 284.2], 'piedra', 1.4, MAM, vis, 'piedras')
muro([7.5, 209.4, 5.2, 216.1], 'piedra', 1.9, TIE, vis, 'piedras'); muro([22.9, 216.2, 18.7, 226.4, 15.4, 225.2], 'piedra', 1.9, TIE, vis, 'piedras')
muro([98, 201.4, 93.8, 209, 97.5, 212.6], 'piedra', 1.9, MAM, vis, 'piedras')
muro([244.2, 114.6, 239.4, 122.1, 235.6, 121], 'piedra', 2.1, TIE, vis, 'piedras')
muro([3.9, 67.7, 6.7, 70.6], 'encalada', 2.1, TIE, vis); muro([14, 65.2, 6.9, 70.8, 13.6, 76.9, 18.9, 75], 'encalada', 2.1, TIE, vis)
muro([224.4, 22.9, 230.6, 18.1], 'piedra', 1.8, MAM, vis, 'piedras'); muro([243.2, 68.4, 248.7, 66.2], 'encalada', 2, BLO, vis)
json.dump({'origen': 'Barrido de parcelas: fotos de fachada del Catastro (2015) y foto aérea del IGN. Lo escribe scripts/barrido.py.', 'fachadas': F, 'muros': M, 'arboles': T}, open(R + '/data/raw/sv-6.json', 'w'), ensure_ascii=False, indent=1)
print(len(F), 'fichas,', len(M), 'tapias,', len(T), 'árboles')
