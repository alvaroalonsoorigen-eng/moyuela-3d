"""Lleva el eje de cada calle al centro del hueco real entre fachadas. OpenStreetMap lo dibuja a mano y a veces pasa por dentro de una casa:
la casa tapaba entonces media calzada. Solo mueve los puntos que caen dentro de un volumen o a menos de 1 m de una pared.
Uso: python3 scripts/ejes.py   (después de retocar.py y antes de franjas.py). Repetirlo da el mismo resultado."""
import json, math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = R + '/public/data/pueblo.json'; d = json.load(open(P))
# Siempre se parte del trazado original de OpenStreetMap, guardado la primera vez: repetirlo da el mismo resultado.
O = R + '/scripts/ejes-osm.json'; orig = json.load(open(O)) if os.path.exists(O) else {}
for c in d['calles']:
    k = f"{c['id']}|{c.get('nombre') or c['tipo']}|{sum(1 for q in d['calles'][:d['calles'].index(c)] if q['id'] == c['id'])}"
    if k in orig: c['p'] = orig[k]
    else: orig[k] = list(c['p'])
json.dump(orig, open(O, 'w'), ensure_ascii=False, separators=(',', ':'))
FUERA = {'track', 'path', 'steps'}; CEL = 6
eds = [([(e['p'][i], e['p'][i + 1]) for i in range(0, len(e['p']), 2)], e['id']) for e in d['edificios'] if e.get('plantas', 1)]
muros = []
for r, i in eds: muros += [(*r[k - 1], *r[k]) for k in range(len(r))]
for t in d.get('tapias') or []: muros += [tuple(t[k:k + 4]) for k in range(0, len(t) - 3, 2)]
rej, rejE = {}, {}
def celdas(x0, z0, x1, z1): return ((i, j) for i in range(math.floor(min(x0, x1) / CEL), math.floor(max(x0, x1) / CEL) + 1) for j in range(math.floor(min(z0, z1) / CEL), math.floor(max(z0, z1) / CEL) + 1))
for w in muros:
    for k in celdas(*w): rej.setdefault(k, []).append(w)
for q, (r, _) in enumerate(eds):
    xs, zs = zip(*r)
    for k in celdas(min(xs), min(zs), max(xs), max(zs)): rejE.setdefault(k, []).append(q)
def dentro(x, z):
    for q in rejE.get((math.floor(x / CEL), math.floor(z / CEL)), []):
        r = eds[q][0]; c = False
        for (ax, az), (bx, bz) in zip(r, r[1:] + r[:1]):
            if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: c = not c
        if c: return True
    return False
def cerca(x, z, m=8):
    best = m
    for k in celdas(x - m, z - m, x + m, z + m):
        for ax, az, bx, bz in rej.get(k, []):
            l = (bx - ax) ** 2 + (bz - az) ** 2 or 1; t = max(0, min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); best = min(best, math.hypot(ax + t * (bx - ax) - x, az + t * (bz - az) - z))
    return best
mov = 0; peor = 0; quedan = []
for c in d['calles']:
    if c['tipo'] in FUERA: continue
    p = [(c['p'][i], c['p'][i + 2]) for i in range(0, len(c['p']), 3)]; q = [p[0]]
    for a, b in zip(p, p[1:]):
        n = max(1, round(math.dist(a, b) / 2)); q += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
    mal = [dentro(*v) or cerca(*v) < 1 for v in q]
    if not any(mal): continue
    des = [0.0] * len(q); nor = []
    for k, v in enumerate(q):
        a, b = q[max(0, k - 2)], q[min(len(q) - 1, k + 2)]; l = math.dist(a, b) or 1; nor.append((-(b[1] - a[1]) / l, (b[0] - a[0]) / l))
    for k, v in enumerate(q):
        if not mal[k]: continue
        n = nor[k]; mejor = None
        for s in range(-32, 33):
            g = s * .25; x, z = v[0] + n[0] * g, v[1] + n[1] * g
            if dentro(x, z): continue
            nota = min(cerca(x, z), 1.6) - abs(g) * .14
            if mejor is None or nota > mejor[0]: mejor = (nota, g)
        # Si ya está casi centrado no se toca: así repetir el script no mueve nada.
        if mejor and (dentro(*v) or mejor[0] - min(cerca(*v), 1.6) > .2): des[k] = mejor[1]
    if not any(des): continue
    # Suaviza sin volver a meterse en la pared.
    for _ in range(2): des = [des[k] if not mal[k] and not (k and mal[k - 1]) and not (k + 1 < len(q) and mal[k + 1]) else (des[max(0, k - 1)] + 2 * des[k] + des[min(len(q) - 1, k + 1)]) / 4 for k in range(len(q))]
    s = [(v[0] + n[0] * g, v[1] + n[1] * g) for v, n, g in zip(q, nor, des)]
    m = [k for k in range(len(q)) if abs(des[k]) > .05]; mov += len(m); peor = max([peor] + [abs(des[k]) for k in m]); quedan += [(c.get('nombre') or c['tipo'], round(s[k][0]), round(s[k][1])) for k in range(len(q)) if dentro(*s[k])]
    # Quita los puntos que sobran en los tramos rectos.
    sal = [0]
    for k in range(1, len(s) - 1):
        a, b, v = s[sal[-1]], s[k + 1], s[k]; L = math.dist(a, b) or 1
        if any(abs((b[0] - a[0]) * (s[i][1] - a[1]) - (b[1] - a[1]) * (s[i][0] - a[0])) / L > .08 for i in range(sal[-1] + 1, k + 1)): sal.append(k)
    sal.append(len(s) - 1); ys = [c['p'][i + 1] for i in range(0, len(c['p']), 3)]
    c['p'] = [w for k in sal for w in (round(s[k][0], 2), ys[min(len(ys) - 1, round(k / max(1, len(s) - 1) * (len(ys) - 1)))], round(s[k][1], 2))]
# Puntos corregidos a mano, medidos de fachada a fachada con el Catastro y la foto aérea: (calle, punto de partida, punto final).
MANO = [(698734234, (77.41, 9.35), (79.4, 9.5)), (698734234, (77.08, 11.76), (79.0, 12.2)), (401154599, (195.76, 6.11), (195.3, 7.0)),
        (401151684, (2.41, 271.05), (1.7, 271.05)), (401151684, (0.17, 274.44), (-0.75, 274.2)), (401151684, (-0.82, 276.26), (-1.45, 276.26))]
for i, a, b in MANO:
    for c in d['calles']:
        if c['id'] != i: continue
        k = min(range(0, len(c['p']), 3), key=lambda k: math.dist((c['p'][k], c['p'][k + 2]), a))
        if math.dist((c['p'][k], c['p'][k + 2]), a) < 1.2: c['p'][k], c['p'][k + 2] = b
# Señales de poste y farolas de pie: separadas del muro lo justo para que no les corte el disco ni el panel.
def separa(q, m):
    for _ in range(4):
        best = (m, 0, 0)
        for k in celdas(q['x'] - 1, q['z'] - 1, q['x'] + 1, q['z'] + 1):
            for ax, az, bx, bz in rej.get(k, []):
                l = (bx - ax) ** 2 + (bz - az) ** 2 or 1; t = max(0, min(1, ((q['x'] - ax) * (bx - ax) + (q['z'] - az) * (bz - az)) / l)); x, z = q['x'] - ax - t * (bx - ax), q['z'] - az - t * (bz - az); D = math.hypot(x, z)
                if 1e-3 < D < best[0] - 1e-3: best = (D, x / D, z / D)
        if best[0] >= m - 1e-3: return
        if dentro(q['x'], q['z']): best = (-best[0], -best[1], -best[2])
        q['x'] = round(q['x'] + best[1] * (m - best[0]), 2); q['z'] = round(q['z'] + best[2] * (m - best[0]), 2)
# Anchos medidos sobre la foto aérea: en San Clemente la calzada tiene unos 8 m, con acera a los dos lados; en el sur de Malta quedan unos 4,4 m y el eje va más al oeste.
MALTA = [(-0.75, 274.2, -1.1), (-1.45, 276.26, -1.95), (-1.61, 282.48, -2.2), (-1.62, 286.54, -2.2), (-0.92, 304.79, -1.6), (-0.2, 310.88, -0.5), (-0.2, 327.1, 1.7)]  # las dos últimas, hacia el este: la calle va pegada a la casa del 001503300, no por debajo (foto aérea)
for c in d['calles']:
    if c.get('nombre') == 'Calle San Clemente': c['ancho'] = 9  # el bordillo entra medio metro por lado
    if c.get('nombre') == 'Calle Malta':
        c['ancho'] = 4.4
        for k in range(0, len(c['p']), 3):
            for x, z, n in MALTA:
                if abs(c['p'][k + 2] - z) < 0.05 and abs(c['p'][k] - x) < 0.05: c['p'][k] = n
for q in d['mobiliario']:
    if q['t'] == 'farola_pie': separa(q, .42)
for q in d['viario']['senales']:
    if (q.get('soporte') or '').startswith('poste'): separa(q, .5 if q['tipo'].startswith('panel') else .4)
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{mov} puntos de eje llevados al centro de la calle (el que más, {peor:.1f} m); {len(quedan)} siguen dentro de un volumen', quedan[:30])
