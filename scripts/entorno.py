"""Aplica data/raw/sv-24.json (material y remate de tapias, solares con hierba, árboles y cierres vistos) sobre lo que dejan unir.py y retocar.py.
Se puede repetir sin acumular. Uso: python3 scripts/entorno.py   (después de retocar.py y antes de franjas.py)"""
import json, math, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = R + '/public/data/pueblo.json'
d = json.load(open(P)); M = json.load(open(R + '/scripts/muros.json')); S = json.load(open(R + '/data/raw/sv-24.json'))
falta, n = [], 0
for c in S['ajustes_muros']:
    # "en" es el primer punto de la tapia; si trae "p", ese es su trazado corregido.
    c = dict(c); en = c.pop('en'); m = next((m for m in M if m['p'][:2] == en or m['p'] == c.get('p')), None)
    if m: m.update(c); n += 1
    else: falta.append(en)
if falta: print('tapias sin encontrar:', falta)
# Tapia leída dos veces: el cierre de Horno Bajo 1 va en la línea de fachada (111, -36.6 a 111.7, -31.8); esta otra lectura cruzaba el paso, que en la foto aérea está libre.
M = [m for m in M if m['p'] != [110.6, -36.6, 108.3, -33.3]]
for q in S['muros']:
    if not any(m['p'] == q['p'] for m in M): M.append(q)
json.dump(M, open(R + '/scripts/muros.json', 'w'), ensure_ascii=False, indent=1)
d['tapias'] = [m['p'] for m in M]; d['tapiaTipos'] = [dict({'porton': 'no'}, **{k: v for k, v in m.items() if k not in ('p', 'n', 'id')}) for m in M]
d['maleza'] = S['maleza']
def fuera(q):
    """El tronco leído en la calzada se corre al borde, igual que en retocar.py: la copa vista desde el aire no da el pie exacto."""
    m = (.1, 0, 0)
    for c in d['calles']:
        if c['tipo'] in ('track', 'path', 'footway', 'steps'): continue
        for k in range(0, len(c['p']) - 3, 3):
            a, b, u, v = c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5]; w = max(0, min(1, ((q[0] - a) * (u - a) + (q[1] - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2 or 1))); x, z = a + w * (u - a), b + w * (v - b)
            m = max(m, (c['ancho'] / 2 + .7 - math.dist(q[:2], (x, z)), x, z))
    if .1 < m[0] < 2.2: l = math.dist(q[:2], m[1:]) or 1; return [round(q[0] + (q[0] - m[1]) / l * m[0], 1), round(q[1] + (q[1] - m[2]) / l * m[0], 1), *q[2:]]
    return q
# Cada pasada volvía a sumar los mismos árboles: fuera los repetidos y los que quedaron en la calzada.
crudos = [q for q in S['arboles'] if fuera(q) != q]; vistos = []
for q in [fuera(q) for q in S['arboles']] + d['arboles']:  # manda la ficha nueva
    if q not in crudos and all(math.dist(q[:2], w[:2]) > .5 for w in vistos): vistos.append(q)
d['arboles'] = vistos
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'entorno: {n} tapias ajustadas de {len(M)}, {len(S["arboles"])} árboles y {len(S["maleza"])} solares con hierba')
