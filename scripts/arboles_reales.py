"""Recoloca los árboles con la ortofoto del IGN: solo donde se ve una copa (mancha oscura y rugosa).
Los prados verdes y lisos no llevan árboles. Uso: python3 -I scripts/arboles_reales.py [lamina.jpg]"""
import site, sys, json, math, os
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageDraw, ImageFile, ImageFilter, ImageStat
ImageFile.LOAD_TRUNCATED_IMAGES = True; Image.MAX_IMAGE_PIXELS = None
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = R + '/public/data/pueblo.json'
d = json.load(open(P)); O = json.load(open(R + '/src/mundo/orto.json'))['casco']; df = d['orto']['desfase']
im = Image.open(R + '/data/raw/orto.jpg').convert('RGB'); X0, Z0, AN, AL = O
kx, kz = im.width / AN, im.height / AL
px = lambda x, z: ((x + df['dx'] - X0) * kx, (z + df['dz'] - Z0) * kz)
mt = 1.0  # celda de 1 m
nx, nz = int(AN / mt), int(AL / mt)
g = im.resize((nx, nz), Image.BOX); a = g.load()
L = im.convert('L'); L1 = L.resize((nx, nz), Image.BOX)
fondo = L1.filter(ImageFilter.GaussianBlur(9)).load(); suave = L1.filter(ImageFilter.GaussianBlur(1.2)); l = suave.load()
# rugosidad: desviación local
q = L1.filter(ImageFilter.GaussianBlur(3)); rg = Image.new('L', (nx, nz)); r_ = rg.load(); q_ = q.load(); b_ = L1.load()
for j in range(nz):
    for i in range(nx): r_[i, j] = min(255, abs(b_[i, j] - q_[i, j]) * 4)
rg = rg.filter(ImageFilter.GaussianBlur(4)).load()
ocup = Image.new('L', (nx, nz), 0); dr = ImageDraw.Draw(ocup)
cel = lambda x, z: ((x + df['dx'] - X0) / mt, (z + df['dz'] - Z0) / mt)
for e in d['edificios']:
    p = [cel(e['p'][i], e['p'][i + 1]) for i in range(0, len(e['p']), 2)]; dr.polygon(p, fill=255); dr.line(p + p[:1], fill=255, width=4)
for c in d['calles']:
    p = [cel(c['p'][i], c['p'][i + 2]) for i in range(0, len(c['p']), 3)]; dr.line(p, fill=255, width=max(2, round((c.get('ancho') or 3) + 1)))
oc = ocup.load()
# Sombras de las casas: hasta 9 m alrededor solo cuentan copas claramente verdes.
cerca = ocup.filter(ImageFilter.MaxFilter(13)).load()
bosques = Image.new('L', (nx, nz), 0); db = ImageDraw.Draw(bosques)
for z in d['zonas']:
    if z['tipo'] == 'bosque':
        r = z.get('p') or z.get('r'); s = 3 if len(r) % 3 == 0 and len(r) % 2 else 2
        db.polygon([cel(r[i], r[i + s - 1]) for i in range(0, len(r) - s + 1, s)], fill=255)
bo = bosques.load()
UM = float(os.environ.get('UM', 64)); RU = float(os.environ.get('RU', 14))
cand = []
for j in range(2, nz - 2):
    for i in range(2, nx - 2):
        if oc[i, j]: continue
        v = l[i, j]; R_, G_, B_ = a[i, j]
        if v > UM or B_ > G_ + 6 or R_ > G_ + 10: continue
        if rg[i, j] < RU and not (v < UM - 14): continue
        if cerca[i, j] and not (G_ > B_ + 9 and G_ > R_ + 4 and v > 30): continue
        cand.append((v, i, j))
cand.sort(); celdas = {}; out = []
for v, i, j in cand:
    x, z = X0 + (i + .5) * mt - df['dx'], Z0 + (j + .5) * mt - df['dz']; b = bool(bo[i, j]); sep = 4.4 if b else 4.8
    ci, cj = int(x // 5), int(z // 5)
    if any(math.dist((x, z), q) < sep for m in (-1, 0, 1) for n in (-1, 0, 1) for q in celdas.get((ci + m, cj + n), ())): continue
    celdas.setdefault((ci, cj), []).append((x, z)); h = (math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1
    ag = any(abs(c['p'][k] - x) < 12 and abs(c['p'][k + 2] - z) < 12 for c in d['cauces'] for k in range(0, len(c['p']), 3))
    out.append([round(x, 1), round(z, 1), round((1.8 if b else 2.0) + h, 1), 2 if ag else 1 if b else 0])
print('antes', len(d['arboles']), 'ahora', len(out), 'candidatos', len(cand))
if len(sys.argv) > 1:
    c = im.crop((0, 0, im.width, im.height)); w = ImageDraw.Draw(c)
    for x, z, r, t in out:
        u, v = px(x, z); w.ellipse([u - 4, v - 4, u + 4, v + 4], outline='red', width=2)
    c0 = im.resize((980, 943)); W = Image.new('RGB', (1970, 1650)); W.paste(c0, (0, 0)); W.paste(c.resize((980, 943)), (985, 0))
    u, v = px(-40, 20); b = (int(u - 420), int(v - 300), int(u + 420), int(v + 300)); W.paste(im.crop(b).resize((980, 700)), (0, 948)); W.paste(c.crop(b).resize((980, 700)), (985, 948)); W.save(sys.argv[1])
else:
    d['arboles'] = out; json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
