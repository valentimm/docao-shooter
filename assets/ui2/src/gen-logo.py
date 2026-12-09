# Fonte: Fredoka 700 (instância estática de assets/fonts/Fredoka.woff2 via fontTools.varLib.instancer, salva como fredoka700.ttf ao lado deste script).
# Rodar: python3 gen-logo.py  -> logo.svg, logo-compact.svg, icon.svg, icon-plain.svg, favicon.svg
# Gera o logo vetorial "Docão Shooter 2.0" (texto convertido em curvas, Fredoka 700, OFL).
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import math
F = TTFont('fredoka700.ttf'); GS = F.getGlyphSet(); CM = F.getBestCmap(); HM = F['hmtx']
BROWN = '#4a2612'; BROWN_D = '#2e160a'

def glyph(ch, x, base, size, rot=0, sy=1.0):
    """path d de um caractere: x esquerda, base = linha de base, rotação em graus em torno do centro."""
    g = CM[ord(ch)]; s = size / 1000
    adv = HM[g][0] * s
    bp = BoundsPen(GS); GS[g].draw(bp); x0, y0, x1, y1 = bp.bounds
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2
    a = math.radians(rot); c, si = math.cos(a), math.sin(a)
    # font (u,v) -> local: ((u-cx)*s, -(v-cy)*s*sy) rotacionado, depois translada
    tx = x + cx * s; ty = base - cy * s * sy
    t = (s * c, -s * si, s * sy * si, s * sy * c, 0, 0)  # placeholder
    # matriz affine: [a b c d e f] p/ (u,v): X = a*u + c*v + e, Y = b*u + d*v + f
    A = c * s; B = si * s; C = si * s * sy; D = -c * s * sy
    # (u-cx, v-cy) -> X = c*s*(u-cx) + si*s*sy*(v-cy)... simplificado com sinal p/ y para baixo
    E = tx - (A * cx + C * cy); Fo = ty - (B * cx + D * cy)
    pen = SVGPathPen(GS); GS[g].draw(TransformPen(pen, (A, B, C, D, E, Fo)))
    return pen.getCommands(), adv

def word(text, x, base, size, track=0, rots=None, lifts=None):
    ds = []; cur = x
    for i, ch in enumerate(text):
        r = rots[i] if rots else 0; l = lifts[i] if lifts else 0
        d, adv = glyph(ch, cur, base - l, size, r); ds.append(d); cur += adv + track
    return ds, cur - track - x

def width(text, size, track=0):
    return sum(HM[CM[ord(ch)]][0] * size / 1000 for ch in text) + track * (len(text) - 1)

DEFS = f'''<defs>
<linearGradient id="gY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset=".45" stop-color="#ffd21f"/><stop offset="1" stop-color="#f7a90f"/></linearGradient>
<linearGradient id="gO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffab4a"/><stop offset=".5" stop-color="#ff7a1a"/><stop offset="1" stop-color="#e5560c"/></linearGradient>
<linearGradient id="gHead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd24a"/><stop offset="1" stop-color="#f9a51a"/></linearGradient>
<linearGradient id="gSnout" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa060"/><stop offset="1" stop-color="#f2703a"/></linearGradient>
<radialGradient id="gRed" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ff5a4a"/><stop offset="1" stop-color="#d42a22"/></radialGradient>
<linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#1f5fd0"/></linearGradient>
</defs>'''

def pig(cx, cy, k=1.0, gun=True, rim=True):
    """cabeça do Docão (centro cx,cy; raio ~ 120*k)."""
    S = lambda v: v * k
    o = f'<g transform="translate({cx} {cy}) scale({k})" stroke-linejoin="round" stroke-linecap="round">'
    ink = f'stroke="{BROWN}" stroke-width="9"'
    if rim:
        R = 'fill="#fff4dc" stroke="#fff4dc" stroke-width="30"'
        for sx in (-1, 1): o += f'<path d="M{sx*62} -78 C{sx*80} -150 {sx*118} -168 {sx*150} -160 C{sx*160} -120 {sx*140} -70 {sx*110} -38 Z" {R}/>'
        o += f'<path d="M-22 -112 L-30 -150 L-8 -126 L2 -164 L14 -126 L36 -148 L26 -110 Z" {R}/>'
        o += f'<path d="M0 -128 C84 -128 132 -70 132 6 C132 82 74 122 0 122 C-74 122 -132 82 -132 6 C-132 -70 -84 -128 0 -128 Z" {R}/>'
    # orelhas
    for sx in (-1, 1):
        o += f'<path d="M{sx*62} -78 C{sx*80} -150 {sx*118} -168 {sx*150} -160 C{sx*160} -120 {sx*140} -70 {sx*110} -38 Z" fill="url(#gHead)" {ink}/>'
        o += f'<path d="M{sx*80} -86 C{sx*94} -132 {sx*118} -144 {sx*138} -142 C{sx*142} -112 {sx*130} -80 {sx*110} -60 Z" fill="#ff8a5c"/>'
    # topete
    o += f'<path d="M-22 -112 L-30 -150 L-8 -126 L2 -164 L14 -126 L36 -148 L26 -110 Z" fill="#ffc21f" {ink}/>'
    # cabeça
    o += f'<path d="M0 -128 C84 -128 132 -70 132 6 C132 82 74 122 0 122 C-74 122 -132 82 -132 6 C-132 -70 -84 -128 0 -128 Z" fill="url(#gHead)" {ink}/>'
    o += '<path d="M-92 -70 C-70 -104 -30 -116 6 -114" fill="none" stroke="#fff3b0" stroke-width="10" opacity=".75"/>'
    # bochechas
    o += '<ellipse cx="-86" cy="34" rx="20" ry="14" fill="#ff7a4a" opacity=".55"/><ellipse cx="86" cy="34" rx="20" ry="14" fill="#ff7a4a" opacity=".55"/>'
    # sobrancelhas
    o += f'<path d="M-66 -64 Q-44 -80 -22 -66" fill="none" stroke="{BROWN}" stroke-width="10"/><path d="M22 -66 Q44 -80 66 -64" fill="none" stroke="{BROWN}" stroke-width="10"/>'
    # olhos
    for sx in (-1, 1):
        ex = sx * 42
        o += f'<ellipse cx="{ex}" cy="-24" rx="27" ry="31" fill="#fffaf0" stroke="{BROWN}" stroke-width="6"/>'
        o += f'<circle cx="{ex + sx*2}" cy="-20" r="17" fill="#5a2a10"/><circle cx="{ex + sx*2}" cy="-20" r="10" fill="#1d0c04"/>'
        o += f'<circle cx="{ex + sx*2 - 6}" cy="-27" r="6" fill="#fff"/><circle cx="{ex + sx*2 + 6}" cy="-13" r="2.6" fill="#fff"/>'
    # focinho
    o += f'<ellipse cx="0" cy="34" rx="52" ry="36" fill="url(#gSnout)" {ink}/>'
    o += '<ellipse cx="-4" cy="20" rx="30" ry="8" fill="#ffc29a" opacity=".7"/>'
    o += f'<ellipse cx="-17" cy="38" rx="9" ry="13" fill="#7a2a10"/><ellipse cx="17" cy="38" rx="9" ry="13" fill="#7a2a10"/>'
    # sorriso
    o += f'<path d="M-40 84 Q0 106 40 84" fill="none" stroke="{BROWN}" stroke-width="8"/>'
    o += '</g>'
    if gun:
        # lançador de água: corpo azul, anel amarelo, boca vermelha; mãozinha amarela
        gr = f'<g transform="translate({cx - 196*k} {cy + 30*k}) scale({k}) rotate(24)" fill="#fff4dc" stroke="#fff4dc" stroke-width="30" stroke-linejoin="round"><path d="M-10 -26 L86 -34 C104 -34 112 -22 112 -8 C112 6 104 16 86 16 L40 18 L44 58 L18 62 L10 18 L-10 18 Z"/><rect x="-34" y="-30" width="30" height="50" rx="8"/><ellipse cx="-36" cy="-5" rx="12" ry="22"/></g>'
        gr += f'<g transform="translate({cx - 186*k} {cy + 92*k}) scale({k})" fill="#fff4dc" stroke="#fff4dc" stroke-width="30"><path d="M-30 -12 C-30 -36 10 -40 22 -22 C34 -4 20 20 -2 20 C-22 20 -30 6 -30 -12 Z"/></g>'
        g = gr + f'<g transform="translate({cx - 196*k} {cy + 30*k}) scale({k}) rotate(24)" stroke="{BROWN}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">'
        g += '<path d="M-10 -26 L86 -34 C104 -34 112 -22 112 -8 C112 6 104 16 86 16 L40 18 L44 58 L18 62 L10 18 L-10 18 Z" fill="url(#gBlue)"/>'
        g += '<path d="M64 -30 L74 -30 L76 14 L66 14 Z" fill="#ff7a1a" stroke-width="5"/>'
        g += '<rect x="-34" y="-30" width="30" height="50" rx="8" fill="#ffd21f"/>'
        g += '<ellipse cx="-36" cy="-5" rx="12" ry="22" fill="#e83a2a"/><ellipse cx="-38" cy="-5" rx="5" ry="10" fill="#7a1a10" stroke="none"/>'
        g += '<path d="M8 -20 L80 -26" fill="none" stroke="#bfe0ff" stroke-width="5" opacity=".8"/>'
        g += '</g>'
        g += f'<g transform="translate({cx - 186*k} {cy + 92*k}) scale({k})" stroke="{BROWN}" stroke-width="8"><path d="M-30 -12 C-30 -36 10 -40 22 -22 C34 -4 20 20 -2 20 C-22 20 -30 6 -30 -12 Z" fill="url(#gHead)"/></g>'
        return g, o
    return '', o

def stacked(text, size, cx, base, fill, track, rots, lifts, shadow=14, edge=34):
    w = width(text, size, track); ds, _ = word(text, cx - w / 2, base, size, track, rots, lifts)
    d = ' '.join(ds)
    rim = f'<path d="{d}" transform="translate(0 {shadow/2})" fill="#fff4dc" stroke="#fff4dc" stroke-width="{edge+shadow+12}" stroke-linejoin="round"/>'
    back = rim + f'<path d="{d}" transform="translate(0 {shadow})" fill="{BROWN_D}" stroke="{BROWN_D}" stroke-width="{edge}" stroke-linejoin="round"/>'
    mid = f'<path d="{d}" fill="{BROWN}" stroke="{BROWN}" stroke-width="{edge}" stroke-linejoin="round"/>'
    front = f'<path d="{d}" fill="{fill}"/>'
    return back, mid, front, d, w

def badge(x, y, r):
    d20, w20 = word('2.0', 0, 0, r * 0.98, 3)
    ds = ' '.join(d20)
    return (f'<g transform="translate({x} {y}) rotate(-8)"><circle r="{r+16}" fill="#fff4dc"/><circle r="{r+10}" fill="{BROWN}"/><circle r="{r}" fill="url(#gRed)" stroke="#fff" stroke-width="{r*0.07:.1f}"/>'
            f'<ellipse cx="{-r*0.25}" cy="{-r*0.45}" rx="{r*0.45}" ry="{r*0.2}" fill="#fff" opacity=".25"/>'
            f'<path d="{ds}" transform="translate({-w20/2} {r*0.36})" fill="#fff8ec" stroke="{BROWN}" stroke-width="{r*0.08:.1f}" paint-order="stroke"/></g>')

def full():
    W, H = 1000, 760
    rotsA = [-6, 3, -3, 4, -5]; liftsA = [0, 6, -4, 8, 0]
    rotsB = [-4, 2, -2, 3, -3, 2, -4]; liftsB = [0, 4, -2, 2, -3, 4, 0]
    a = stacked('DOCÃO', 236, 470, 500, 'url(#gY)', -6, rotsA, liftsA, 16, 40)
    b = stacked('SHOOTER', 158, 450, 668, 'url(#gO)', -4, rotsB, liftsB, 14, 36)
    gun, head = pig(470, 200, 0.95)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="Docão Shooter 2.0"><title>Docão Shooter 2.0</title>{DEFS}'
    # ordem: sombra/borda das palavras atrás da cabeça? a cabeça fica atrás das letras (sai por trás)
    s += f'<g>{head}</g>{gun}'
    s += b[0] + a[0] + b[1] + a[1] + b[2] + a[2]
    s += badge(470 + b[4] / 2 + 62, 620, 54)
    s += '</svg>'
    return s

def compact():
    W, H = 780, 300
    a = stacked('DOCÃO', 140, 476, 150, 'url(#gY)', -4, [-5, 3, -2, 4, -4], [0, 4, -2, 5, 0], 10, 26)
    b = stacked('SHOOTER', 96, 462, 252, 'url(#gO)', -3, [-3, 2, -2, 2, -2, 2, -3], [0, 3, -1, 2, -2, 3, 0], 9, 24)
    _, head = pig(150, 166, 0.78, gun=False)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="Docão Shooter 2.0"><title>Docão Shooter 2.0</title>{DEFS}{head}'
    s += b[0] + a[0] + b[1] + a[1] + b[2] + a[2]
    s += badge(462 + b[4] / 2 + 44, 214, 38) + '</svg>'
    return s

def icon(px=512, badge20=True):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Docão Shooter 2.0"><title>Docão Shooter 2.0</title>{DEFS}'
    s += '<linearGradient id="gBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff7a1a"/></linearGradient>'
    s += f'<rect x="8" y="8" width="496" height="496" rx="112" fill="url(#gBg)" stroke="{BROWN}" stroke-width="16"/>'
    s += '<circle cx="256" cy="276" r="190" fill="#ffe08a" opacity=".35"/>'
    _, head = pig(256, 300, 1.32, gun=False, rim=False); s += head
    if badge20: s += badge(408, 412, 62)
    return s + '</svg>'

def favicon():
    # cabeça simplificada para 16–48 px: contorno grosso, sem detalhes finos
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{DEFS}'
    s += f'<rect x="1.5" y="1.5" width="61" height="61" rx="15" fill="#ff8a1f" stroke="{BROWN}" stroke-width="3"/>'
    s += f'<g stroke="{BROWN}" stroke-width="3" stroke-linejoin="round">'
    s += '<path d="M14 22 L10 7 L26 14 Z M50 22 L54 7 L38 14 Z" fill="#ffd24a"/>'
    s += '<ellipse cx="32" cy="35" rx="23" ry="21" fill="url(#gHead)"/>'
    s += '<ellipse cx="32" cy="41" rx="11" ry="8" fill="#ff8a4a"/></g>'
    s += f'<circle cx="23" cy="29" r="4" fill="{BROWN}"/><circle cx="41" cy="29" r="4" fill="{BROWN}"/>'
    s += f'<ellipse cx="28.5" cy="41.5" rx="2.2" ry="3" fill="#6a200c"/><ellipse cx="35.5" cy="41.5" rx="2.2" ry="3" fill="#6a200c"/>'
    return s + '</svg>'

open('logo.svg', 'w').write(full())
open('logo-compact.svg', 'w').write(compact())
open('icon.svg', 'w').write(icon())
open('icon-plain.svg', 'w').write(icon(badge20=False))
open('favicon.svg', 'w').write(favicon())
print('ok')
