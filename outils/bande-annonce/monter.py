# Montage image par image (PIL) envoyé à ffmpeg. Mode d'emploi : LISEZ-MOI.md (même dossier).
# Usage : BANDE=/dossier/de/travail python3 monter.py bande|reel
import sys, os, subprocess, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B = os.environ.get('BANDE', '/tmp/wbc-bande')  # img/, titres/, clips/ et les vidéos produites
BRUTS = os.environ.get('BRUTS')  # films Higgsfield d'origine (brut-<nom>.mp4) ; sinon ceux du jeu, plus petits
DU_JEU = {'intro': 'intro-navette', 'fete': 'fete-legendaire'}
def film(nom):
    if BRUTS and os.path.exists(f'{BRUTS}/brut-{nom}.mp4'): return f'{BRUTS}/brut-{nom}.mp4'
    return f"{R}/public/ui/videos/{DU_JEU.get(nom, 'gros-plan-' + nom)}.mp4"
W, H, FPS = 1080, 1920, 30
quoi = sys.argv[1]
def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def back(x): x = max(0, min(1, x)); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

# --- Fond émail + rayons (pour les écrans encadrés et les bandes)
fond = Image.new('RGB', (W, H)); d = ImageDraw.Draw(fond)
for y in range(H):
    t = y / H; a, b2 = ((0x1d, 0x4f, 0x96), (0x11, 0x37, 0x72)) if t < .52 else ((0x11, 0x37, 0x72), (0x0a, 0x22, 0x50))
    u = t / .52 if t < .52 else (t - .52) / .48
    d.line([(0, y), (W, y)], fill=tuple(int(a[i] + (b2[i] - a[i]) * u) for i in range(3)))
rayons = Image.open(f'{R}/public/ui/or-email/rayons.webp').convert('RGBA').resize((1300, 1300), Image.BILINEAR)
rayons.putalpha(rayons.getchannel('A').point(lambda v: int(v * .55)))
def fond_rayons(t):
    r = rayons.rotate(t * 6, resample=Image.BILINEAR).resize((2600, 2600), Image.BILINEAR)
    f = fond.copy(); f.paste(r, (W // 2 - 1300, 1050 - 1300), r); return f

# --- Écran du jeu dans un cadre d'or
cache = {}
def telephone(chemin):
    if chemin in cache: return cache[chemin]
    lw = 668; im = Image.open(chemin).convert('RGB'); lh = round(lw * im.height / im.width); im = im.resize((lw, lh), Image.LANCZOS)
    bord = 16; tw, th = lw + 2 * bord, lh + 2 * bord
    m = Image.new('L', (lw, lh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, lw - 1, lh - 1), 44, fill=255)
    cadre = Image.new('RGBA', (tw, th), 0)
    g = Image.new('RGBA', (tw, th)); gd = ImageDraw.Draw(g)
    stops = [(0, (0xff, 0xf3, 0xc4)), (.22, (0xf6, 0xd2, 0x7a)), (.5, (0xc8, 0x90, 0x2e)), (.74, (0xf6, 0xd2, 0x7a)), (1, (0x9a, 0x6a, 0x1f))]
    for k in range(tw + th):
        u = k / (tw + th)
        for j in range(len(stops) - 1):
            if stops[j][0] <= u <= stops[j + 1][0]:
                v = (u - stops[j][0]) / (stops[j + 1][0] - stops[j][0]); col = tuple(int(stops[j][1][i] + (stops[j + 1][1][i] - stops[j][1][i]) * v) for i in range(3)); break
        gd.line([(k, 0), (k - th, th)], fill=col + (255,), width=2)
    mc = Image.new('L', (tw, th), 0); ImageDraw.Draw(mc).rounded_rectangle((0, 0, tw - 1, th - 1), 56, fill=255)
    cadre.paste(g, (0, 0), mc)
    ImageDraw.Draw(cadre).rounded_rectangle((bord - 3, bord - 3, tw - bord + 2, th - bord + 2), 47, outline=(0x7a, 0x54, 0x16, 255), width=3)
    cadre.paste(im, (bord, bord), m)
    ombre = Image.new('RGBA', (tw + 120, th + 120), 0); ImageDraw.Draw(ombre).rounded_rectangle((60, 80, tw + 60, th + 80), 56, fill=(0, 0, 0, 150))
    ombre = ombre.filter(ImageFilter.GaussianBlur(26)); ombre.alpha_composite(cadre, (60, 60))
    cache[chemin] = ombre; return ombre

# --- Titres (PNG plein cadre) : on garde la zone utile pour l'animation
titres = {}
def titre(nom):
    if nom not in titres:
        im = Image.open(f'{B}/titres/{nom}.png').convert('RGBA'); bb = im.getbbox(); titres[nom] = (im.crop(bb), bb)
    return titres[nom]

def images_clip(nom, debut, duree, vitesse, taille):
    dos = f'{B}/clips/{nom}-{debut}-{vitesse}-{taille[0]}'
    if not os.path.isdir(dos):
        os.makedirs(dos)
        sw, sh = taille
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(debut), '-i', film(nom), '-t', str(duree * vitesse + .2),
                        '-vf', f'setpts=PTS/{vitesse},fps={FPS},scale={sw}:{sh}:flags=lanczos', '-q:v', '2', f'{dos}/%04d.jpg'], check=True)
    return sorted(os.path.join(dos, f) for f in os.listdir(dos))

def cadre_plein(img, t, dur, mouv):
    # mouv : 'bas' (descend), 'zoom' (avance), 'haut'
    w = W if mouv != 'zoom' else int(W * (1 + .08 * ease(t / dur)))
    h = round(w * img.height / img.width)
    im = img.resize((w, h), Image.BILINEAR)
    marge = h - H; u = ease(t / dur)
    y = int(marge * (u if mouv == 'bas' else (1 - u) if mouv == 'haut' else .45))
    x = (w - W) // 2
    return im.crop((x, y, x + W, y + H)).convert('RGB')

PLANS = json.load(open(os.path.join(os.path.dirname(__file__), f'plan-{quoi}.json')))
temps, premier = PLANS['temps'], PLANS['premier']
proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                         '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', f'{B}/{quoi}-image.mp4'], stdin=subprocess.PIPE)
debut = 0.0; total = 0; reperes = []
for k, p in enumerate(PLANS['plans']):
    fin_plan = premier + sum(q['temps'] for q in PLANS['plans'][:k + 1]) * temps
    if k == len(PLANS['plans']) - 1: fin_plan = PLANS['duree']
    n = round(fin_plan * FPS) - total; dur = n / FPS; reperes.append(round(total / FPS, 3))
    src = None
    if p['type'] in ('plein', 'telephone'): src = Image.open(f"{B}/img/{p['img']}").convert('RGB') if p['type'] == 'plein' else telephone(f"{B}/img/{p['img']}")
    if p['type'] in ('clip', 'bande'):
        taille = (W, round(W * (1280 if p['type'] == 'clip' else 704) / (720 if p['type'] == 'clip' else 1280)))
        if p.get('large'): taille = (W, 1964)
        cl = images_clip(p['clip'], p.get('debut', 0), dur, p.get('vitesse', 1), taille)
    for i in range(n):
        t = i / FPS
        if p['type'] == 'plein': fr = cadre_plein(src, t, dur, p.get('mouv', 'bas'))
        elif p['type'] == 'telephone':
            fr = fond_rayons(total / FPS + t).convert('RGBA'); s = 1 + .035 * ease(t / dur)
            ph = src.resize((round(src.width * s), round(src.height * s)), Image.BILINEAR) if s != 1 else src
            fr.alpha_composite(ph, (W // 2 - ph.width // 2, 390 - 60 - round((ph.height - src.height) * .3)))
            fr = fr.convert('RGB')
        elif p['type'] == 'clip':
            im = Image.open(cl[min(i, len(cl) - 1)]).convert('RGB'); y = (im.height - H) // 2; fr = im.crop((0, y, W, y + H))
        elif p['type'] == 'bande':
            fr = fond_rayons(total / FPS + t); im = Image.open(cl[min(i, len(cl) - 1)]).convert('RGB')
            y0 = 1080 - im.height // 2; d2 = ImageDraw.Draw(fr)
            d2.rectangle((0, y0 - 14, W, y0 + im.height + 13), fill=(0xc8, 0x90, 0x2e)); d2.rectangle((0, y0 - 14, W, y0 - 10), fill=(0xff, 0xf3, 0xc4))
            d2.rectangle((0, y0 + im.height + 9, W, y0 + im.height + 13), fill=(0x7a, 0x54, 0x16)); fr.paste(im, (0, y0))
        elif p['type'] == 'fin': fr = fond_rayons(total / FPS + t)
        fr = fr.convert('RGBA')
        for j, nom in enumerate(p.get('titres', [])):
            tim, bb = titre(nom); a = ease((t - .08 - j * .18) / .28); sc = .86 + .14 * back((t - .08 - j * .18) / .32)
            if a <= 0: continue
            im2 = tim.resize((max(1, round(tim.width * sc)), max(1, round(tim.height * sc))), Image.BILINEAR)
            if a < 1: im2.putalpha(im2.getchannel('A').point(lambda v: int(v * a)))
            cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
            fr.alpha_composite(im2, (round(cx - im2.width / 2), round(cy - im2.height / 2)))
        if p.get('flash') and t < .2:
            blanc = Image.new('RGBA', (W, H), (255, 255, 255, int(200 * (1 - t / .2)))); fr.alpha_composite(blanc)
        proc.stdin.write(fr.convert('RGB').tobytes())
    total += n
proc.stdin.close(); proc.wait()
json.dump(reperes, open(f'{B}/{quoi}-reperes.json', 'w'))
print(quoi, 'images', total, 'durée', total / FPS, 'repères', reperes)
