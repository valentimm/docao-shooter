#!/usr/bin/env python3
"""Gera os samples do jogo (assets/audio/sfx.ogg — sprite único, assets/audio/music/*.ogg) e o manifesto sfx-manifest.js.

Fontes (todas CC0 — ver CREDITS.md). Baixe os pacotes e aponte SRC pra pasta:
  oga/ffl/Prepared SFX Library   The Free Firearm Sound Library (bart)       opengameart.org/content/the-free-firearm-sound-library
  oga/x-25-CC0-bang-sfx          25 CC0 bang/firework SFX (rubberduck)       opengameart.org/content/25-cc0-bang-firework-sfx
  oga/x-shotgunsounds            Shotgun reload sound effects (zer0sol)      opengameart.org/content/shotgun-reload-sound-effects
  oga/x-gun_reload_-_starninjas  2 gun reloads (starninjas)                  opengameart.org/content/2-gun-reloads
  oga/*.wav                      gun reload sounds (springyspringo / bmaczero / zer0sol)
  kenney packs                   impact/rpg/interface/casino/sci-fi/digital/jingles (kenney.nl, CC0)
  music/                         trilhas CC0 do OpenGameArt (ver CREDITS.md)
  ../assets-src2/                armas de brinquedo (CC0): medieval_sfx_textures (StillNorthMedia/OGA: besta, arco, sabre),
                                 20 sword sound effects (StarNinjas), swishes (artisticdude), swoshes (qubodup),
                                 Light Sabre Sounds (aquinn) — ver CREDITS.md

Uso: SRC=/caminho/assets-src python3 tools/build-sfx-assets.py   (precisa de ffmpeg, numpy, scipy)
Cada sample sai mono 48 kHz, cortado no ataque, com fade, pico em -1 dBFS; o manifesto guarda a
loudness (momentânea máx. 400 ms, LUFS, como se tocasse nos 2 canais) pro jogo nivelar por categoria.
"""
import os, sys, json, subprocess, tempfile, hashlib
import numpy as np
from scipy.signal import lfilter, resample_poly, butter, sosfilt

SRC = os.environ.get('SRC', '/workspace/sons-upgrade/assets-src')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOUT = os.path.join(ROOT, 'assets/audio/music')
SR = 48000
FFL = 'oga/ffl/Prepared SFX Library/'
G = {k: FFL + v for k, v in {
    'A42': '1911/A_42P.wav', 'A34': '1911/A_34P.wav', 'B24': '1917/B_24P.wav', 'B16': '1917/B_16P.wav',
    'C28': 'AK-47/C_28P.wav', 'C31': 'AK-47/C_31P.wav', 'D32': 'AR-15/D_32P.wav', 'D24': 'AR-15/D_24P.wav',
    'E25': 'Arisaka/E_25P.wav', 'E18': 'Arisaka/E_18P.wav', 'F47': 'Bersa/F_47P.wav', 'F41': 'Bersa/F_41P.wav',
    'G31': 'Carl Gustav M45/G_31P.wav', 'G20': 'Carl Gustav M45/G_20P.wav', 'H21': 'CD/H_21P.wav', 'H16': 'CD/H_16P.wav',
    'I22': 'Marlin 336/I_22P.wav', 'I17': 'Marlin 336/I_17P.wav', 'K22': 'Model 12/K_22P.wav', 'K17': 'Model 12/K_17P.wav',
    'L23': 'Model 1894/L_23P.wav', 'M21': 'Mosin Nagant/M_21P.wav', 'M26': 'Mosin Nagant/M_26P.wav',
    'N30': 'Mossberg/N_30P.wav', 'N26': 'Mossberg/N_26P.wav', 'O21': 'Nova/O_21P.wav', 'O17': 'Nova/O_17P.wav',
    'P30': 'PPSh/P_30P.wav', 'R35': 'Ruger Mark III/R_35P.wav', 'R30': 'Ruger Mark III/R_30P.wav',
    'S14': 'Ruger Single Six/S_14P.wav', 'S11': 'Ruger Single Six/S_11P.wav', 'U14': 'SKS/U_14P.wav',
    'T27': 'Savage 10 .300 Blackout/T_27P.wav', 'T17': 'Savage 10 .300 Blackout/T_17P.wav',
    'V27': 'Smith & Wesson 642/V_27P.wav', 'V22': 'Smith & Wesson 642/V_22P.wav',
    'W29': 'Tikka/W_29P.wav', 'W24': 'Tikka/W_24P.wav', 'X39': 'Walther PPQ/X_39P.wav', 'X31': 'Walther PPQ/X_31P.wav',
}.items()}
K = lambda pack, f: f'{pack}/Audio/{f}'
BANG = lambda f: 'oga/x-25-CC0-bang-sfx/' + f
SHOTGUN = lambda f: 'oga/x-shotgunsounds/ShotgunSounds/' + f
SFX100 = lambda f: 'music/sfx100/' + f

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)

def kweight(x):
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    return lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)

def m400(x):
    """Momentânea máx. (400 ms, passo 100 ms) em LUFS, mono tocado nos 2 canais (+3,01 dB)."""
    y = kweight(np.concatenate([x, np.zeros(SR // 2)])) ** 2
    w, h = int(SR * 0.4), int(SR * 0.1)
    c = np.concatenate([[0], np.cumsum(y)])
    best = max((c[i + w] - c[i]) / w for i in range(0, max(1, len(y) - w), h))
    return -0.691 + 10 * np.log10(best + 1e-12) + 3.01

def onset(x, thr=0.1):
    pk = np.abs(x).max()
    return max(0, int(np.argmax(np.abs(x) > thr * pk)) - int(0.003 * SR))

def proc(path, start=None, length=0.5, st=0.0, fade=0.5, hp=30, lp=None, skip=0.0, fadein=0.002, thr=0.1, gain_db=0.0, sat=0.0):
    """start=None -> ataque detectado; st=semitons (varispeed); fade=fração final com fade-out."""
    x = load(path)
    s = onset(x, thr) if start is None else int(start * SR)
    s += int(skip * SR)
    x = x[s:]
    if st:
        r = 2 ** (st / 12.0)          # mais agudo = mais curto (varispeed, como fita)
        up, down = 1000, int(round(1000 * r))
        x = resample_poly(x, up, down)
    n = min(len(x), int(length * SR))
    x = x[:n].copy()
    if hp: x = sosfilt(butter(2, hp, 'hp', fs=SR, output='sos'), x)
    if lp: x = sosfilt(butter(2, lp, 'lp', fs=SR, output='sos'), x)
    fi = max(1, int(fadein * SR)); x[:fi] *= np.linspace(0, 1, fi)
    fo = int(n * fade)
    if fo > 1: x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    if sat:  # saturação suave: segura o pico do estalo e deixa o tiro mais denso (menos trabalho pro limitador do jogo)
        x = x / (np.abs(x).max() + 1e-12)
        x = np.tanh(x * sat) / np.tanh(sat)
    return x * 10 ** (gain_db / 20)

def mix(*parts):
    """parts: (sinal, atraso_s, ganho)"""
    n = max(int(d * SR) + len(s) for s, d, g in parts)
    y = np.zeros(n)
    for s, d, g in parts:
        i = int(d * SR); y[i:i + len(s)] += s * g
    return y

SPRITE = []          # todos os samples num arquivo só (um fetch, um decode, sem cabeçalho Vorbis repetido)
GAP = 0.1
def write(name, x, peak_db=-1.0):
    x = x / (np.abs(x).max() + 1e-12) * 10 ** (peak_db / 20)
    off = sum(len(a) for a in SPRITE) / SR
    SPRITE.append(x); SPRITE.append(np.zeros(int(GAP * SR)))
    return {'o': round(off, 4), 'd': round(len(x) / SR, 3), 'm': round(m400(x), 1)}

def write_sprite():
    y = np.concatenate([np.zeros(int(GAP * SR))] + SPRITE)
    with tempfile.NamedTemporaryFile(suffix='.f32') as t:
        y.astype(np.float32).tofile(t.name)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', t.name,
                        '-c:a', 'libvorbis', '-q:a', '3', os.path.join(ROOT, 'assets/audio/sfx.ogg')], check=True)
    return round(len(y) / SR, 2)

# ---------------------------------------------------------------- tabela de samples
# id: lista de variantes (cada uma é kwargs de proc() ou uma função que devolve o sinal)
TR = dict(fade=0.7, sat=2.5)
def shot(code, st=0.0, length=0.5, **k): return dict(path=G[code], st=st, length=length, **{**TR, **k})
def tail(code, length=1.0, st=0.0): return dict(path=G[code], skip=0.05, length=length, st=st, fade=0.85, fadein=0.03, lp=5000)

# ---------------------------------------------------------------- armas de brinquedo, melee, lasers (2ª leva)
A2 = lambda p: '../assets-src2/' + p
SW = lambda n: A2(f'swish/swishes/swish-{n}.wav')
SWO = lambda n: A2(f'swosh/swosh-{n:02d}.flac')
MED = lambda f: A2('med1/' + f) if f.split()[0] in ('Crossbow', 'English', 'Scythian', 'Katana') else A2('med2/' + f)
CLASH = lambda n: A2(f'swc/sword_clash.{n}.ogg')
SABRE = lambda n: A2('light_sabre1_0.mp3' if n == 1 else 'light_sabre2.mp3')

def nrm(x): return x / (np.abs(x).max() + 1e-12)

def MX(*layers):
    """Mistura de camadas: (kwargs de proc, atraso s, ganho dB relativo). Cada camada entra normalizada."""
    def f():
        return mix(*[(nrm(proc(**{**dict(fade=.5), **kw})), d, 10 ** (g / 20)) for kw, d, g in layers])
    return f

def SWEEP(path, r0, r1, dur, start=0.0, fi=.04, fo=.3, hp=40, lp=None):
    """Varre a velocidade de reprodução r0 -> r1 (spool-up/down do minigun): pitch e velocidade juntos, como fita."""
    x = load(path)[int(start * SR):int((start + 6.0) * SR)]
    n = int(dur * SR); r = np.linspace(r0, r1, n); pos = np.cumsum(r)
    pos = pos % max(1, len(x) - 2)
    y = np.interp(pos, np.arange(len(x)), x)
    if hp: y = sosfilt(butter(2, hp, 'hp', fs=SR, output='sos'), y)
    if lp: y = sosfilt(butter(2, lp, 'lp', fs=SR, output='sos'), y)
    a = int(fi * SR); y[:a] *= np.linspace(0, 1, a); b = int(fo * SR); y[-b:] *= np.linspace(1, 0, b) ** 2
    return y

def LOOP(path, start, dur, xf=0.35, hp=50, lp=None):
    """Trecho em loop sem emenda: o final entra em fade-cruzado (potência igual) com o começo."""
    x = load(path); s0 = int(start * SR); n = int(dur * SR); xn = int(xf * SR)
    seg = x[s0:s0 + n + xn].copy()
    if hp: seg = sosfilt(butter(2, hp, 'hp', fs=SR, output='sos'), seg)
    if lp: seg = sosfilt(butter(2, lp, 'lp', fs=SR, output='sos'), seg)
    head, tail = seg[:xn].copy(), seg[n:n + xn].copy()
    t = np.linspace(0, np.pi / 2, xn)
    out = seg[:n].copy(); out[:xn] = head * np.sin(t) + tail * np.cos(t)
    return out

SPEC = {
    # tiros (camada "corpo": tiro de perto, seco)
    'shot-pistol':  [shot('X39', length=.45), shot('F47', length=.45), shot('X39', .5, .45), shot('F47', -.5, .45)],
    'shot-revolver':[shot('V27', length=.55), shot('S14', length=.55), shot('V27', -.4, .55)],
    'shot-revolver2':[shot('S14', 1, .5), shot('V27', 1, .5), shot('S14', .4, .5)],
    'shot-smg':     [shot('G31', length=.35), shot('G31', .6, .35), shot('G31', -.4, .35)],
    'shot-p90':     [shot('P30', 1.5, .3), shot('P30', 2, .3), shot('G31', 2, .3)],
    'shot-rifle':   [shot('D32', length=.55), shot('U14', length=.55), shot('D32', -.5, .55), shot('U14', .4, .55)],
    'shot-commando':[shot('C28', length=.5), shot('C28', .6, .5), shot('U14', .3, .5)],
    'shot-famas':   [shot('D32', 1.2, .45), shot('D24', 1, .45, thr=.3), shot('U14', 1.5, .45)],
    'shot-lmg':     [shot('C28', -1.5, .6), shot('C31', -1, .6), shot('U14', -1.5, .6)],
    'shot-minigun': [shot('P30', -.5, .2, fade=.8), shot('G31', -1, .2, fade=.8), shot('C28', 1, .2, fade=.8)],
    'shot-shotgun': [shot('K22', length=.8), shot('O21', length=.8), shot('H21', length=.8)],
    'shot-semi':    [shot('O21', .8, .7), shot('H21', .6, .7), shot('N30', length=.7)],
    # Furadeira de Prego: antes era um .22 mais agudo (fino, sem corpo). Agora estalo pneumático + prego batendo em metal
    'shot-prego':   [MX((dict(path=SFX100('shot_02.ogg'), length=.25, hp=200, sat=2), 0, 0), (dict(path=K('impact-sounds', f'impactMetal_light_00{i}.ogg'), length=.2), .004, -5), (dict(path=G['R35'], st=3, length=.18, hp=400, fade=.7), 0, -9)) for i in (0, 2, 4)],
    # caudas (camada "rabo": eco do campo aberto, gravações de média distância, sem o transiente)
    'tail-pistol':  [tail('A34', .9), tail('F41', .9), tail('X31', .8)],
    'tail-rifle':   [tail('E18', 1.2), tail('M26', 1.2), tail('B16', 1.1)],
    'tail-shotgun': [tail('K17', 1.3), tail('O17', 1.2), tail('H16', 1.3)],
    'tail-smg':     [tail('V22', .7, 1), tail('S11', .7, 1)],
    # bazuca / explosões
    'launch':       [dict(path=BANG(f'cannon_0{i}.ogg'), length=1.1, fade=.6, sat=2) for i in (1, 2, 3, 4)],
    'boom':         [dict(path=BANG(f'bang_0{i}.ogg'), length=1.6, fade=.6, sat=2) for i in (1, 3, 5, 7)],
    'boom-low':     [dict(path=K('sci-fi-sounds', f'lowFrequency_explosion_00{i}.ogg'), length=1.8, fade=.6) for i in (0, 1)],
    # recarga (trechos cortados no ataque)
    'rl-out':   [dict(path='oga/gunreload1.wav', start=.115, length=.2, fade=.5), dict(path='oga/reload.wav', start=.595, length=.22, fade=.5),
                 dict(path='oga/x-gun_reload_-_starninjas/gun_reload.1.ogg', start=.285, length=.22, fade=.5)],
    'rl-in':    [dict(path='oga/clipload1.wav', start=.09, length=.3, fade=.5), dict(path='oga/clipload2.wav', start=.065, length=.3, fade=.5),
                 dict(path='oga/assaultriflereload1_0.wav', start=1.035, length=.16, fade=.5)],
    'rl-charge':[dict(path='oga/assaultriflereload1_0.wav', start=1.19, length=.35, fade=.5), dict(path='oga/gunreload1.wav', start=.79, length=.3, fade=.5),
                 dict(path='oga/reload.wav', start=1.02, length=.3, fade=.5)],
    'rl-bolt':  [dict(path='oga/x-gun_reload_-_starninjas/gun_reload.2.ogg', start=.225, length=.6, fade=.5),
                 dict(path='oga/x-gun_reload_-_starninjas/gun_reload.1.ogg', start=.58, length=.4, fade=.5)],
    'rl-round': [dict(path='oga/singlebullet1.wav', start=.12, length=.25, fade=.5), dict(path=SHOTGUN('Subsequent Shells.mp3'), start=.67, length=.1, fade=.4)],
    'rl-shell': [dict(path=SHOTGUN('Subsequent Shells.mp3'), start=.67, length=.32, fade=.5), dict(path=SHOTGUN('First Shell.mp3'), start=.355, length=.35, fade=.5)],
    'rl-pump':  [dict(path=SHOTGUN('Rack.mp3'), start=.625, length=.45, fade=.5), dict(path='oga/shotguncock_0.wav', start=.1, length=.45, fade=.5)],
    'rl-clank': [dict(path=K('impact-sounds', f'impactMetal_medium_00{i}.ogg'), length=.35, fade=.6) for i in (0, 2, 3)],
    'rl-thunk': [dict(path=K('impact-sounds', f'impactWood_medium_00{i}.ogg'), length=.3, fade=.6) for i in (0, 1, 2)],
    'rl-cloth': [dict(path=K('rpg-audio', f'cloth{i}.ogg'), length=.45, fade=.5) for i in (1, 2, 3, 4)],
    'rl-ray':   [dict(path=K('sci-fi-sounds', f'forceField_00{i}.ogg'), length=.6, fade=.6) for i in (0, 1, 2)],
    'dry-fire': [dict(path=K('rpg-audio', 'metalClick.ogg'), length=.2, fade=.5), dict(path=K('rpg-audio', 'metalLatch.ogg'), length=.2, fade=.5)],
    # passos por piso + pulo/queda
    **{f'step-{s}': [dict(path=K('impact-sounds', f'footstep_{s}_00{i}.ogg'), length=.35, fade=.4) for i in range(5)]
       for s in ('concrete', 'wood', 'grass', 'snow', 'carpet')},
    'jump':  [dict(path=K('rpg-audio', f'cloth{i}.ogg'), length=.3, fade=.5) for i in (1, 2, 3, 4)],
    'land':  [dict(path=K('impact-sounds', f'impactSoft_heavy_00{i}.ogg'), length=.35, fade=.5) for i in range(5)],
    # faca
    'knife-slash': [dict(path=K('rpg-audio', 'knifeSlice.ogg'), length=.4), dict(path=K('rpg-audio', 'knifeSlice2.ogg'), length=.4)],
    'knife-draw':  [dict(path=K('rpg-audio', f'drawKnife{i}.ogg'), length=.5) for i in (1, 2, 3)],
    'knife-hit':   [dict(path=K('impact-sounds', f'impactPunch_medium_00{i}.ogg'), length=.35) for i in range(4)],
    # feedback de acerto
    'hit':      [dict(path=K('interface-sounds', f'tick_00{i}.ogg'), length=.12, fade=.5) for i in (1, 2, 4)],
    'headshot': [dict(path=K('impact-sounds', f'impactPlate_light_00{i}.ogg'), length=.5, fade=.7) for i in range(4)],
    # interface
    'ui-click': [dict(path=K('interface-sounds', f'click_00{i}.ogg'), length=.15, fade=.5) for i in (1, 2, 3)],
    'ui-select':[dict(path=K('interface-sounds', f'select_00{i}.ogg'), length=.3, fade=.5) for i in (1, 2)],
    'ui-toggle':[dict(path=K('interface-sounds', f'toggle_00{i}.ogg'), length=.25, fade=.5) for i in (1, 2)],
    # caixa
    'crate-tick': [dict(path=K('casino-audio', f'card-slide-{i}.ogg'), length=.18, fade=.6) for i in (1, 2, 3, 4, 5, 6)],
    'crate-chips':[dict(path=K('casino-audio', f'chips-stack-{i}.ogg'), length=.6, fade=.6) for i in (1, 2, 3)],
    'crate-fanfare':[dict(path=K('music-jingles', 'Pizzicato jingles/jingles_PIZZI10.ogg'), length=2.5, fade=.3)],
    'crate-epic':   [dict(path=K('music-jingles', 'Steel jingles/jingles_STEEL00.ogg'), length=3, fade=.3)],
}

K2 = lambda pack, f: K(pack, f)
LS = lambda n: dict(path=K('sci-fi-sounds', f'laserSmall_00{n}.ogg'))
SPEC2 = {
    # --- Besta, arco, estilingue (gravações de besta/arco da biblioteca StillNorthMedia, CC0)
    'shot-besta':  [dict(path=MED('Crossbow Shoot.wav'), start=t, length=.55, fade=.6, hp=60) for t in (.30, 1.40, 2.48)],
    'shot-arco':   [dict(path=MED('English Longbow Shoot.wav'), start=.08, length=.5, fade=.6, hp=60),
                    dict(path=MED('English Longbow Shoot.wav'), start=1.24, length=.5, fade=.6, hp=60),
                    dict(path=MED('Scythian Recurve Shoot.wav'), start=.20, length=.5, fade=.6, hp=60),
                    dict(path=MED('Scythian Recurve Shoot.wav'), start=3.40, length=.5, fade=.6, hp=60)],
    'shot-estilingue': [dict(path=SFX100('spring_04.ogg'), length=.4, fade=.6, hp=150), dict(path=SFX100('spring_06.ogg'), length=.4, fade=.6, hp=150),
                        dict(path=SFX100('spring_03.ogg'), length=.35, fade=.6, hp=150, st=-2)],
    'estica': [dict(path=K('rpg-audio', f'creak{i}.ogg'), length=.4, fade=.5, hp=120) for i in (1, 2)],
    'splat':  [dict(path=K('sci-fi-sounds', 'slime_000.ogg'), length=.4, fade=.5), dict(path=K('sci-fi-sounds', 'slime_001.ogg'), length=.4, fade=.5),
               dict(path=K('impact-sounds', 'impactSoft_heavy_001.ogg'), length=.35, fade=.5)],
    # --- Disco Voador: whoosh de verdade + "fiu" de fase de disco
    'shot-disco': [MX((dict(path=SW(9), length=.2), 0, 0), (dict(path=K('digital-audio', 'phaserUp1.ogg'), length=.4, hp=300), .01, -7)),
                   MX((dict(path=SW(7), length=.2), 0, 0), (dict(path=K('digital-audio', 'phaserUp5.ogg'), length=.4, hp=300), .01, -7)),
                   MX((dict(path=SWO(31), length=.7), 0, 0), (dict(path=K('digital-audio', 'phaserUp3.ogg'), length=.45, hp=300), .02, -8))],
    # --- Ray Gun (lasers do pacote Sci-fi Sounds, Kenney)
    'shot-ray': [dict(path=K('sci-fi-sounds', f'laserLarge_00{i}.ogg'), length=.5, fade=.5, hp=80) for i in (0, 2, 4)],
    'ray-hit':  [dict(path=K('sci-fi-sounds', f'explosionCrunch_00{i}.ogg'), length=.35, fade=.5) for i in (0, 1, 2)],
    'ray-bounce': [dict(path=K('sci-fi-sounds', f'impactMetal_00{i}.ogg'), length=.25, fade=.5, st=2) for i in (0, 1, 2)],
    'blaster': [dict(path=K('sci-fi-sounds', f'laserRetro_00{i}.ogg'), length=.3, fade=.5, hp=150) for i in (0, 1, 2, 3)],
    # --- Snipers: estalo gravado (camada por cima dos arquivos sintetizados de grave, que ficam como estão)
    'crack-sniper':   [shot('M21', length=.3, hp=120), shot('M26', length=.3, hp=120), shot('E25', -1, .3, hp=120)],
    'crack-canhao':   [dict(path=BANG('cannon_05.ogg'), length=.5, fade=.6, sat=2), shot('T27', -3, .4, hp=80)],
    'crack-carabina': [shot('W29', length=.3, hp=150), shot('I22', length=.3, hp=150), shot('L23', length=.3, hp=150)],
    # --- Lança-Milho e pipoca
    'shot-milho': [MX((dict(path=SFX100('plop_01.ogg'), length=.3), 0, 0), (dict(path=SW(4), length=.15), 0, -6), (dict(path=K('rpg-audio', 'metalClick.ogg'), length=.15), .07, -9)),
                   MX((dict(path=SFX100('plop_02.ogg'), length=.3), 0, 0), (dict(path=SW(9), length=.2), 0, -6), (dict(path=K('rpg-audio', 'metalLatch.ogg'), length=.15), .07, -9)),
                   MX((dict(path=SFX100('shot_02.ogg'), length=.3), 0, 0), (dict(path=SW(5), length=.15), 0, -6), (dict(path=K('rpg-audio', 'metalClick.ogg'), length=.15), .07, -9))],
    'pipoca': [dict(path=SFX100('plop_01.ogg'), length=.25, fade=.5, hp=200), dict(path=SFX100('plop_02.ogg'), length=.25, fade=.5, hp=200),
               dict(path=SFX100('other_04.ogg'), length=.22, fade=.5, hp=200)],
    # --- Saco de Presentes (pano + sininho)
    'shot-saco': [MX((dict(path=K('rpg-audio', 'cloth2.ogg'), length=.35), 0, 0), (dict(path=SFX100('bell_02.ogg'), length=.6, fade=.6, hp=300), .05, -9)),
                  MX((dict(path=K('rpg-audio', 'cloth3.ogg'), length=.35), 0, 0), (dict(path=SFX100('bell_01.ogg'), length=.6, fade=.6, hp=300), .05, -9)),
                  MX((dict(path=K('rpg-audio', 'cloth4.ogg'), length=.35), 0, 0), (dict(path=SFX100('bell_03.ogg'), length=.6, fade=.6, hp=300), .05, -9))],
    'gift-jingle': [dict(path=SFX100(f'bell_0{i}.ogg'), length=.5, fade=.6, hp=300) for i in (1, 2)],
    # --- Tampa do Tacho: panela de verdade
    'tampa': [dict(path=K('rpg-audio', f'metalPot{i}.ogg'), length=.45, fade=.6) for i in (1, 2, 3)],
    'tampa-bash': [MX((dict(path=K('impact-sounds', f'impactPlate_heavy_00{i}.ogg'), length=.4), 0, 0), (dict(path=K('impact-sounds', f'impactPunch_medium_00{i}.ogg'), length=.25), 0, -6)) for i in (0, 1, 2)],
    'tampa-break': [MX((dict(path=K('impact-sounds', f'impactMetal_heavy_00{i}.ogg'), length=.7), 0, 0), (dict(path=K('rpg-audio', f'metalPot{i + 1}.ogg'), length=.4), .03, -4)) for i in (0, 1, 2)],
    # --- Pau de choque, estaca, parede
    'zap': [MX((dict(path=K('digital-audio', n), length=.4, hp=100), 0, 0), (dict(path=K('sci-fi-sounds', f'forceField_00{i}.ogg'), length=.42, hp=100), 0, -5))
            for n, i in (('zap1.ogg', 1), ('zap2.ogg', 3), ('zapTwoTone2.ogg', 4))],
    'stake': [MX((dict(path=K('impact-sounds', f'impactMining_00{i}.ogg'), length=.25), 0, 0), (dict(path=K('impact-sounds', f'impactWood_heavy_00{i}.ogg'), length=.2), 0, -4)) for i in (0, 1, 2)],
    'wallpen': [dict(path=K('impact-sounds', f'impactWood_light_00{i}.ogg'), length=.18, fade=.5) for i in range(4)],
    # --- Granada / Copo Bomba: lançar, quicar, estourar a fumaça
    'toss': [dict(path=SW(10), length=.15, fade=.5), dict(path=SW(11), length=.15, fade=.5), dict(path=K('rpg-audio', 'cloth1.ogg'), length=.25, fade=.5)],
    'bounce': [dict(path=K('impact-sounds', f'impactTin_medium_00{i}.ogg'), length=.2, fade=.5) for i in range(4)],
    'pop': [MX((dict(path=SFX100('plop_01.ogg'), length=.3), 0, 0), (dict(path=SFX100('hit_03.ogg'), length=.3), 0, -5)),
            MX((dict(path=SFX100('plop_02.ogg'), length=.3), 0, 0), (dict(path=SFX100('hit_04.ogg'), length=.3), 0, -5))],
    # --- Minigun: giro, parada, vapor do superaquecimento
    'mg-start': [lambda: SWEEP(K('sci-fi-sounds', 'engineCircular_000.ogg'), .45, 1.25, .6, lp=3000)],
    'mg-stop':  [lambda: SWEEP(K('sci-fi-sounds', 'engineCircular_002.ogg'), 1.25, .35, .9, lp=3000, fi=.01, fo=.5)],
    'steam': [dict(path=SFX100('noise_01.ogg'), length=.45, fade=.6, hp=2000), dict(path=SFX100('noise_02.ogg'), length=.5, fade=.6, hp=2000)],
    # --- camada grave gravada (no lugar do seno sintetizado) e rastro do foguete
    'thump': [dict(path=K('impact-sounds', f'impactPunch_heavy_00{i}.ogg'), length=.25, fade=.6, hp=35, lp=260) for i in (0, 1)]
              + [dict(path=K('sci-fi-sounds', 'lowFrequency_explosion_000.ogg'), length=.3, fade=.6, hp=35, lp=240)],
    'launch-hiss': [dict(path=K('sci-fi-sounds', f'thrusterFire_00{i}.ogg'), length=.8, fade=.6, hp=1500) for i in (0, 1)],
    # --- Sabre de Luz / Sabre Duplo
    'saber-hum': [lambda: LOOP(SABRE(1), 4.2, 1.6, lp=2500)],
    'saber-swing': [MX((dict(path=MED('Sabre Swing.wav'), start=9.04, length=.45, hp=100), 0, 0), (dict(path=SWO(3), length=.5, hp=80), 0, -2), (dict(path=SABRE(2), start=3.3, length=.5, fade=.6, hp=80), 0, -7)),
                    MX((dict(path=MED('Katana Swing.wav'), start=5.76, length=.45, hp=100), 0, 0), (dict(path=SWO(5), length=.5, hp=80), 0, -2), (dict(path=SABRE(2), start=3.3, length=.5, fade=.6, hp=80), 0, -7)),
                    MX((dict(path=MED('Sabre Swing.wav'), start=15.9, length=.5, hp=100), 0, 0), (dict(path=SW(9), length=.2, hp=80), 0, -2), (dict(path=SABRE(2), start=3.3, length=.5, fade=.6, hp=80), 0, -7))],
    'saber-clash': [MX((dict(path=CLASH(n), length=.42, hp=150, lp=9000), 0, 0), (dict(path=K('digital-audio', z), length=.3, hp=200), 0, -7)) for n, z in ((1, 'zap2.ogg'), (3, 'zap1.ogg'), (5, 'zapTwoTone.ogg'))],
    'saber-parry': [MX((dict(path=CLASH(n), length=.3, hp=200, lp=9000), 0, 0), (dict(path=K('digital-audio', 'zap1.ogg'), length=.2, hp=300), 0, -9)) for n in (2, 4, 9)],
    'saber-parry2': [MX((dict(path=CLASH(n), length=.6, hp=150, lp=9000), 0, 0), (dict(path=K('digital-audio', z), length=.4, hp=200), 0, -5), (dict(path=SFX100('bell_02.ogg'), length=.5, hp=800), .02, -14)) for n, z in ((7, 'zapTwoTone.ogg'), (10, 'zap2.ogg'))],
    'saber-dash': [MX((dict(path=SWO(31), length=.5, hp=80), 0, 0), (dict(path=SABRE(2), start=3.3, length=.5, fade=.6, hp=80), 0, -9)), MX((dict(path=SWO(32), length=.5, hp=80), 0, 0), (dict(path=SABRE(2), start=3.3, length=.5, fade=.6, hp=80), 0, -9))],
    'saber-spin': [MX((dict(path=SWO(32), start=.2, length=.55, hp=80), 0, 0), (dict(path=SABRE(1), start=3.6, length=.55, fade=.6, hp=80), 0, -6)), MX((dict(path=SWO(28), length=.55, hp=80), 0, 0), (dict(path=SABRE(1), start=3.6, length=.55, fade=.6, hp=80), 0, -6))],
    'saber-throw': [MX((dict(path=SWO(3), length=.45, hp=80), 0, 0), (dict(path=K('digital-audio', 'phaserDown1.ogg'), length=.4, hp=300), 0, -9)), MX((dict(path=SWO(13), length=.45, hp=80), 0, 0), (dict(path=K('digital-audio', 'phaserDown2.ogg'), length=.4, hp=300), 0, -9))],
    'saber-catch': [MX((dict(path=K('impact-sounds', f'impactMetal_light_00{i}.ogg'), length=.25), 0, 0), (dict(path=K('digital-audio', 'zap1.ogg'), length=.15, hp=300), 0, -9)) for i in (0, 1)],
    'saber-spinhit': [MX((dict(path=CLASH(n), length=.3, hp=200, lp=9000), 0, 0), (dict(path=K('digital-audio', 'zap2.ogg'), length=.2, hp=300), 0, -7)) for n in (6, 7)],
}
SPEC.update(SPEC2)


MUSIC = {  # id: (arquivo relativo a SRC, corte opcional em s) — SRC = pasta das fontes baixadas (ver cabeçalho)
    'menu':      ('../music2/funkydisco.flac', None),  # Funky Disco Beats to Boogie/Woogie to (Fupi), CC0
    'fazenda':   ('music/fields_of_cabbage.ogg', None),
    'faroeste':  ('music/spagetti_western.ogg', None),
    'bar':       ('music/crowded_pub_2025_1.ogg', None),
    'natal':     ('music/christmass.mp3', None),
    'jazz':      ('../music2/shop_theme/Buy Something!.ogg', 88.0),  # Shop Theme: Buy Something! (bossa nova), CC0
}

def build_reverencia():
    """Gongo CC0 (rubberduck) + melodia pentatônica original sintetizada (Karplus-Strong)."""
    gong = proc(SFX100('gong_01.ogg'), length=4.2, fade=.5, hp=40)
    rng = np.random.default_rng(7)
    def pluck(f, dur, amp):
        n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); y = np.zeros(n)
        for i in range(n):
            y[i] = buf[i % p]; buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
        return y * amp * np.exp(-np.linspace(0, 4, n))
    notes = [(587.3, .55), (659.3, .80), (784.0, 1.05), (880.0, 1.30), (784.0, 1.65), (659.3, 1.95), (587.3, 2.3)]
    parts = [(gong, 0, 1.0)] + [(pluck(f, 1.4, .28), t, 1.0) for f, t in notes]
    y = mix(*parts)[:int(4.18 * SR)]
    y = np.concatenate([y, np.zeros(max(0, int(4.18 * SR) - len(y)))])  # mesma duração do emote
    fo = int(.6 * SR); y[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    y = y / np.abs(y).max() * 10 ** (-1.5 / 20)
    with tempfile.NamedTemporaryFile(suffix='.f32') as t:  # MP3 de propósito: toca em qualquer Safari
        y.astype(np.float32).tofile(t.name)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', t.name,
                        '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(ROOT, 'assets/audio/reverencia.mp3')], check=True)
    return round(m400(y), 1)

def music_lufs(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    line = [l for l in r.splitlines() if l.strip().startswith('I:')][-1]
    return float(line.split()[1])

def main():
    only = set(sys.argv[1:])
    man = {}
    for sid, variants in SPEC.items():
        if only and sid not in only: continue
        man[sid] = []
        for i, v in enumerate(variants):
            if callable(v): sig = v()
            else: v = dict(v); path = v.pop('path'); sig = proc(path, **v)
            e = write(f'{sid}-{i + 1}', sig); e['o'] = round(e['o'] + GAP, 4)  # o sprite começa com GAP de silêncio
            man[sid].append(e)
        print(sid, [(e['m'], e['d']) for e in man[sid]])
    mus = {}
    if not only or 'music' in only:
        os.makedirs(MOUT, exist_ok=True)
        for mid, (path, cut) in MUSIC.items():
            out = os.path.join(MOUT, mid + '.ogg')
            cmd = ['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(SRC, path)]
            if cut: cmd += ['-t', str(cut)]
            subprocess.run(cmd + ['-ac', '2', '-ar', '44100', '-c:a', 'libvorbis', '-b:a', '48k' if mid == 'menu' else '56k', out], check=True)
            mus[mid] = {'f': mid + '.ogg', 'i': music_lufs(out)}
            print('music', mid, mus[mid], os.path.getsize(out))
    rev = None
    if not only or 'reverencia' in only:
        rev = build_reverencia(); print('reverencia M400', rev)
    if only: return
    print('sprite', write_sprite(), 's')
    js = ('// GERADO por tools/build-sfx-assets.py — não editar à mão.\n'
          '// Tudo em assets/audio/sfx.ogg: o = início (s), d = duração (s), m = loudness momentânea máx. (LUFS, estéreo).\n'
          f'export const SFX = {json.dumps(man, separators=(",", ":"))};\n'
          '// i = loudness integrada (LUFS) da trilha em assets/audio/music.\n'
          f'export const MUSIC = {json.dumps(mus, separators=(",", ":"))};\n')
    open(os.path.join(ROOT, 'sfx-manifest.js'), 'w').write(js)

if __name__ == '__main__':
    main()
