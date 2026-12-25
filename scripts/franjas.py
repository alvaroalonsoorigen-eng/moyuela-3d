"""Franjas pavimentadas entre la calzada y las casas. Busca los huecos estrechos que quedan entre una calle y las fachadas,
los contrasta con la foto aérea (descarta los que tienen vegetación) y guarda sus contornos en public/data/pueblo.json (franjas).
Uso: python3 scripts/franjas.py [lámina.jpg]   Lo revisado a mano va en scripts/franjas.json: "no" y "si" (círculos x, z, radio)."""
import site, sys, os, json, math; sys.path.append(site.getusersitepackages())
from PIL import Image, ImageChops, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = R + '/public/data/pueblo.json'
d = json.load(open(P)); mano = json.load(open(R + '/scripts/franjas.json')) if os.path.exists(R + '/scripts/franjas.json') else {}
Q = .25; X0, Z0, X1, Z1 = -260, -330, 330, 330; W, H = int((X1 - X0) / Q), int((Z1 - Z0) / Q); px = lambda x, z: ((x - X0) / Q, (z - Z0) / Q)
nueva = lambda: Image.new('L', (W, H), 0)
B, C, GR = nueva(), nueva(), nueva(); b, c_, g = (ImageDraw.Draw(q) for q in (B, C, GR))
for e in d['edificios']: b.polygon([px(e['p'][i], e['p'][i + 1]) for i in range(0, len(e['p']), 2)], fill=255)
calles = [c for c in d['calles'] if c['tipo'] not in ('track', 'path', 'footway', 'steps')]
for c in calles:
    p = [px(c['p'][i], c['p'][i + 2]) for i in range(0, len(c['p']), 3)]; r = c['ancho'] / 2 / Q; c_.line(p, fill=255, width=round(2 * r))
    for x, y in p[1:-1]: c_.ellipse((x - r, y - r, x + r, y + r), fill=255)
def crece(m, r, menos=False):
    """Dilata (o encoge) r metros con un contorno casi redondo."""
    f = ImageFilter.MinFilter(3) if menos else ImageFilter.MaxFilter(3)
    for k in range(round(r / Q)):
        if k % 3 == 2: m = m.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 127 else 0)
        m = m.filter(f)
    return m
cierra = lambda m, r: crece(crece(m, r), r, True); y_ = ImageChops.multiply; no = ImageChops.invert; o_ = ImageChops.lighter
BC = o_(B, C); gap = y_(cierra(BC, 3), y_(no(BC), crece(C, 7)))
# Un patio que solo está cerrado por casas no es calle.
gap = y_(gap, no(y_(cierra(B, 2.5), no(crece(C, 2.5)))))
for x, z, r in mano.get('si', []): t = nueva(); ImageDraw.Draw(t).ellipse((*px(x - r, z - r), *px(x + r, z + r)), fill=255); gap = o_(gap, y_(t, no(BC)))
for q in mano.get('zonas', []): t = nueva(); ImageDraw.Draw(t).polygon([px(*v) for v in q], fill=255); gap = o_(gap, y_(t, no(BC)))
for x, z, r in mano.get('no', []): ImageDraw.Draw(gap).ellipse((*px(x - r, z - r), *px(x + r, z + r)), fill=0)
for q in mano.get('fuera', []): ImageDraw.Draw(gap).polygon([px(*v) for v in q], fill=0)
# La foto aérea manda: fuera lo verde.
o = Image.open(R + '/data/raw/orto.jpg').convert('RGB'); ox, oz, an, al = json.load(open(R + '/src/mundo/orto.json'))['casco']; kx, kz = o.size[0] / an, o.size[1] / al
foto = o.crop((round((X0 - ox) * kx), round((Z0 - oz) * kz), round((X1 - ox) * kx), round((Z1 - oz) * kz))).resize((W, H), 2).filter(ImageFilter.GaussianBlur(3))
r_, g_, b_ = foto.split(); verde = ImageChops.subtract(g_, r_, 1, 128).point(lambda v: 255 if v > 126 else 0); luz = foto.convert('L').point(lambda v: 255 if v > 60 else 0)
gap = y_(gap, no(crece(crece(y_(verde, luz), .5, True), 1)))
# Coches aparcados, copas y sombras se confunden con vegetación: lo que la foto enseña pavimentado y se ha mirado a mano entra igual.
for x, z, r in mano.get('firme', []): t = nueva(); ImageDraw.Draw(t).ellipse((*px(x - r, z - r), *px(x + r, z + r)), fill=255); gap = o_(gap, y_(t, no(BC)))
gap = crece(crece(gap, .25, True), .25)
# Componentes: solo cuentan las que tocan la calzada.
pg = gap.load(); toca = y_(gap, crece(C, .5)).load(); visto = bytearray(W * H); comps = []
for y in range(1, H - 1):
    fila = y * W
    for x in range(1, W - 1):
        if not pg[x, y] or visto[fila + x]: continue
        pila, comp, ok = [(x, y)], [], 0; visto[fila + x] = 1
        while pila:
            i, j = pila.pop(); comp.append((i, j)); ok += toca[i, j] > 0
            for u, v in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 < u < W - 1 and 0 < v < H - 1 and pg[u, v] and not visto[v * W + u]: visto[v * W + u] = 1; pila.append((u, v))
        if ok > 6 and len(comp) * Q * Q > .8: comps.append(comp)
limpio = nueva(); pl = limpio.load()
for q in comps:
    for i, j in q: pl[i, j] = 255
# Se mete medio metro bajo la calzada y bajo las paredes para que no quede rendija; el borde libre es el que da al campo.
M = o_(limpio, y_(crece(limpio, .5), BC)); ImageDraw.Draw(M).rectangle((0, 0, W - 1, H - 1), outline=0, width=3); m = M.load(); bc = BC.load(); cc = C.load()
def tramo_de(x, z):
    best = (1e9, None)
    for c in calles:
        for k in range(0, len(c['p']) - 3, 3):
            ax, az, bx, bz = c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5]; l = (bx - ax) ** 2 + (bz - az) ** 2 or 1; t = max(0, min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l))
            best = min(best, (math.hypot(ax + t * (bx - ax) - x, az + t * (bz - az) - z) - c['ancho'] / 2, c['id']))
    return best[1]
T = 48; sal = []; area = 0
def simplifica(l, tol):
    if len(l) < 3: return l
    (ax, ay), (bx, by) = l[0], l[-1]; L = math.hypot(bx - ax, by - ay); k, dm = 0, tol
    for i in range(1, len(l) - 1):
        q = abs((bx - ax) * (l[i][1] - ay) - (by - ay) * (l[i][0] - ax)) / L if L else math.dist(l[i], l[0])
        if q > dm: k, dm = i, q
    return [l[0], l[-1]] if not k else simplifica(l[:k + 1], tol)[:-1] + simplifica(l[k:], tol)
def lazos(x0, y0, w, h):
    """Contornos del trozo: cada lado con su clase (0 pared, 1 borde libre, 2 junta con el trozo vecino, 3 calzada)."""
    dentro = lambda i, j: x0 <= i < x0 + w and y0 <= j < y0 + h and m[i, j] > 0; sig = {}; n = 0
    for j in range(y0, y0 + h):
        for i in range(x0, x0 + w):
            if not m[i, j]: continue
            n += 1
            for (u, v), a, e in (((i, j - 1), (i, j), (i + 1, j)), ((i + 1, j), (i + 1, j), (i + 1, j + 1)), ((i, j + 1), (i + 1, j + 1), (i, j + 1)), ((i - 1, j), (i, j + 1), (i, j))):
                if not dentro(u, v): sig.setdefault(a, []).append((e, 2 if m[u, v] else 3 if cc[u, v] else 0 if bc[u, v] else 1))
    out = []
    while sig:
        a0 = a = next(iter(sig)); lz = []; antes = None
        while True:
            op = sig[a]; k = 0
            if len(op) > 1 and antes: k = min(range(len(op)), key=lambda q: (op[q][0][0] - a[0]) * -antes[1] + (op[q][0][1] - a[1]) * antes[0])
            e, cl = op.pop(k)
            if not op: del sig[a]
            lz.append((a, cl)); antes = (e[0] - a[0], e[1] - a[1]); a = e
            if a == a0: break
        out.append(lz)
    return out, n
def corta(x0, y0, w, h):
    global area
    ls, n = lazos(x0, y0, w, h)
    if not n: return
    ar = lambda l: sum(l[k - 1][0][0] * l[k][0][1] - l[k][0][0] * l[k - 1][0][1] for k in range(len(l)))
    if any(ar(l) < 0 for l in ls) and max(w, h) > 4: # con agujero: se parte otra vez
        if w >= h: corta(x0, y0, w // 2, h); corta(x0 + w // 2, y0, w - w // 2, h)
        else: corta(x0, y0, w, h // 2); corta(x0, y0 + h // 2, w, h - h // 2)
        return
    area += n * Q * Q
    for l in ls:
        if ar(l) <= 0: continue
        N = len(l); corte = [k for k in range(N) if l[k][1] != l[k - 1][1] or (l[k][1] == 2 and (l[k][0][0] - l[k - 1][0][0], l[k][0][1] - l[k - 1][0][1]) != (l[(k + 1) % N][0][0] - l[k][0][0], l[(k + 1) % N][0][1] - l[k][0][1]))]
        if len(corte) < 2: corte = sorted({corte[0] if corte else 0, ((corte[0] if corte else 0) + N // 2) % N})
        pts, cls = [], []
        for q, a in enumerate(corte):
            e = corte[(q + 1) % len(corte)]; e = e if e > a else e + N; s = simplifica([l[k % N][0] for k in range(a, e + 1)], 0 if l[a][1] == 2 else 1.3)
            for v in s[:-1]: pts.append([round(X0 + v[0] * Q, 2), round(Z0 + v[1] * Q, 2)]); cls.append(l[a][1])
        if len(pts) > 2: cx, cz = sum(v[0] for v in pts) / len(pts), sum(v[1] for v in pts) / len(pts); sal.append({'c': tramo_de(cx, cz), 'p': [v for q in pts for v in q], 'b': ''.join(map(str, cls))})
for y in range(0, H, T):
    for x in range(0, W, T): corta(x, y, min(T, W - x), min(T, H - y))
d['franjas'] = sal; json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(sal), 'trozos de franja,', len(comps), 'huecos,', round(area), 'm2')
if len(sys.argv) > 1:
    f = o.crop((round((X0 - ox) * kx), round((Z0 - oz) * kz), round((X1 - ox) * kx), round((Z1 - oz) * kz))).resize((W * 2, H * 2), 3); w = ImageDraw.Draw(f, 'RGBA'); s = 2 / Q
    for q in sal: w.polygon([((q['p'][k] - X0) * s, (q['p'][k + 1] - Z0) * s) for k in range(0, len(q['p']), 2)], fill=(255, 0, 0, 70), outline=(255, 0, 0, 255))
    for e in d['edificios']: w.polygon([((e['p'][i] - X0) * s, (e['p'][i + 1] - Z0) * s) for i in range(0, len(e['p']), 2)], outline=(0, 255, 255, 255))
    for x in range(X0, X1, 20): w.line([((x - X0) * s, 0), ((x - X0) * s, H * 2)], fill=(255, 255, 0, 60)); [w.text(((x - X0) * s + 2, (z - Z0) * s + 2), f'{x},{z}', fill='yellow') for z in range(Z0, Z1, 20)]
    for z in range(Z0, Z1, 20): w.line([(0, (z - Z0) * s), (W * 2, (z - Z0) * s)], fill=(255, 255, 0, 60))
    f.save(sys.argv[1], quality=88)
