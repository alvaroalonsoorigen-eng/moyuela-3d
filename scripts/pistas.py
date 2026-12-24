#!/usr/bin/env python3
"""Pistas de tierra de alrededor del pueblo -> src/mundo/pistas.json.

El trazado sale de OpenStreetMap y se centra sobre la rodada clara que se ve en la foto aérea del IGN
(busca hasta 4 m a cada lado). Solo lo que se alcanza a pie; se corta en calzadas y edificios.
Uso: python3 scripts/pistas.py  (necesita data/raw/orto.jpg y Pillow)
"""
import json, math, os, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(R + '/public/data/pueblo.json')); X0, Z0, AN, AL = json.load(open(R + '/src/mundo/orto.json'))['casco']; df = d['orto']['desfase']
im = Image.open(R + '/data/raw/orto.jpg').convert('L'); W, H = im.size; px = im.load()
CAJA, PASO, ANCHO = 420, 2.5, 2.8
OFS = [k * .5 for k in range(-8, 9)]

def luz(x, z):
    u, v = int((x + df['dx'] - X0) / AN * W), int((z + df['dz'] - Z0) / AL * H)
    return px[u, v] if 0 <= u < W and 0 <= v < H else 128

def dentro(x, z, p):
    s = False; n = len(p)
    for a in range(0, n, 2):
        b = (a - 2) % n
        if (p[a + 1] > z) != (p[b + 1] > z) and x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]: s = not s
    return s

cajas = [(min(e['p'][::2]) - 1, max(e['p'][::2]) + 1, min(e['p'][1::2]) - 1, max(e['p'][1::2]) + 1, e['p']) for e in d['edificios']]
firme = [(c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5], c['ancho'] / 2) for c in d['calles'] if c['tipo'] not in ('track', 'path', 'footway', 'steps') for k in range(0, len(c['p']) - 3, 3)]

def libre(x, z):
    if abs(x) > CAJA or abs(z) > CAJA: return False
    if any(a < x < b and c < z < e and dentro(x, z, p) for a, b, c, e, p in cajas): return False
    for a, b, u, v, m in firme:
        w = max(0, min(1, ((x - a) * (u - a) + (z - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2 or 1)))
        if math.dist((x, z), (a + w * (u - a), b + w * (v - b))) < m + .2: return False
    return True

sal, movido = [], []
for c in d['calles']:
    if c['tipo'] != 'track': continue
    v = [(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]; q = []
    for a, b in zip(v, v[1:]):
        n = max(1, round(math.dist(a, b) / PASO)); q += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    q.append(v[-1])
    if not any(abs(x) < CAJA and abs(z) < CAJA for x, z in q): continue
    N = []
    for k in range(len(q)):
        a, b = q[max(0, k - 2)], q[min(len(q) - 1, k + 2)]; l = math.dist(a, b) or 1; N.append((-(b[1] - a[1]) / l, (b[0] - a[0]) / l))
    # Camino más claro que sus lados, sin saltos: programación dinámica sobre el desvío
    def nota(k, o):
        (x, z), (u, w) = q[k], N[k]; f = lambda t: luz(x + u * (o + t), z + w * (o + t))
        return (f(-.9) + f(-.3) + f(.3) + f(.9)) / 4 - (f(-2.4) + f(2.4)) / 4 - abs(o) * 1.5
    if all(abs(x) > CAJA or abs(z) > CAJA for x, z in q): continue
    coste = [nota(0, o) for o in OFS]; atras = []
    for k in range(1, len(q)):
        nuevo, de = [], []
        for i, o in enumerate(OFS):
            j = max(range(max(0, i - 2), min(len(OFS), i + 3)), key=lambda j: coste[j] - 9 * abs(j - i)); nuevo.append(coste[j] - 9 * abs(j - i) + nota(k, o)); de.append(j)
        coste = nuevo; atras.append(de)
    i = max(range(len(OFS)), key=lambda i: coste[i]); ofs = [i]
    for de in reversed(atras): i = de[i]; ofs.append(i)
    ofs = [OFS[i] for i in reversed(ofs)]
    p = [(x + u * o, z + w * o) for (x, z), (u, w), o in zip(q, N, ofs)]
    for _ in range(3): p = [p[0]] + [tuple((p[k - 1][t] + 2 * p[k][t] + p[k + 1][t]) / 4 for t in (0, 1)) for k in range(1, len(p) - 1)] + [p[-1]]
    movido += [abs(o) for (x, z), o in zip(q, ofs) if abs(x) < CAJA and abs(z) < CAJA]
    t = []
    for w in p + [(9e9, 9e9)]:
        if libre(*w): t.append(w); continue
        if len(t) > 3: sal.append([round(n, 1) for w in t for n in w])
        t = []
json.dump({'ancho': ANCHO, 'pistas': sal}, open(R + '/src/mundo/pistas.json', 'w'), separators=(',', ':'))
print(len(sal), 'tramos,', round(sum(math.dist(s[k:k + 2], s[k + 2:k + 4]) for s in sal for k in range(0, len(s) - 2, 2))), 'm; desvío medio frente al mapa', round(sum(movido) / len(movido), 1), 'm')
