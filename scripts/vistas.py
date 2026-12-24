"""Lista de fachadas que dan a la calle, con el punto de Street View desde el que se ven. Deja data/raw/vistas.json."""
import json, math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
d = json.load(open(R + '/public/data/pueblo.json')); og, mg = d['origen'], d['metrosPorGrado']
D = json.load(open(R + '/data/raw/direcciones.json'))
def pts(p): return [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
def dentro(x, z, r):
    s = False
    for i in range(len(r)):
        (xa, za), (xb, zb) = r[i], r[i - 1]
        if (za > z) != (zb > z) and x < (xb - xa) * (z - za) / (zb - za) + xa: s = not s
    return s
tr = [((c['p'][k], c['p'][k + 2]), (c['p'][k + 3], c['p'][k + 5]), c['ancho'], c.get('nombre') or '') for c in d['calles'] if c['tipo'] not in ('path', 'footway') for k in range(0, len(c['p']) - 3, 3)]
P = [pts(e['p']) for e in d['edificios']]; o = []
for e, r in zip(d['edificios'], P):
    ar = sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))
    for k in range(len(r)):
        a, b = r[k], r[(k + 1) % len(r)]; L = math.dist(a, b)
        if L < 2: continue
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
        if dentro(m[0] + n[0] * .2, m[1] + n[1] * .2, r): n = (-n[0], -n[1])
        if any(dentro(m[0] + n[0] * .6, m[1] + n[1] * .6, q) for q in P): continue
        mj = None
        for A, B, an, nom in tr:
            dx, dz = B[0] - A[0], B[1] - A[1]; l = dx * dx + dz * dz or 1
            t = max(0, min(1, ((m[0] - A[0]) * dx + (m[1] - A[1]) * dz) / l)); c = (A[0] + t * dx, A[1] + t * dz); q = math.dist(m, c)
            if q > an / 2 + 9 or (c[0] - m[0]) * n[0] + (c[1] - m[1]) * n[1] < q * .5: continue
            if not mj or q < mj[0]: mj = (q, c, nom)
        if not mj: continue
        c = mj[1]; v = D.get(e['id'].split('_')[0]); v = v if isinstance(v, list) else [None] * 3
        # Vista desde la calle: el extremo izquierdo es el que queda a la izquierda de quien mira la fachada.
        izq, der = (a, b) if (b[0] - a[0]) * -n[1] + (b[1] - a[1]) * n[0] < 0 else (b, a)
        o.append({'id': e['id'], 'calle': mj[2] or v[1] or '', 'dir': f'{v[0]} {v[1]} {v[2]}', 'largo': round(L, 1), 'plantas': e.get('plantas'), 'uso': e.get('uso'), 'alero': e.get('at'),
                  'frente': [round(q, 1) for q in (*izq, *der)], 'camara': [round(og['lat'] - c[1] / mg['lat'], 6), round(og['lon'] + c[0] / mg['lon'], 6)],
                  'rumbo': round(math.degrees(math.atan2(m[0] - c[0], -(m[1] - c[1]))) % 360), 'dist': round(mj[0], 1), 'xz': [round(m[0], 1), round(m[1], 1)]})
o.sort(key=lambda q: (q['calle'], q['dir']))
json.dump(o, open(R + '/data/raw/vistas.json', 'w'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(o), 'fachadas de', len({q['id'] for q in o}), 'volúmenes'); print(Counter(q['calle'] for q in o).most_common())
