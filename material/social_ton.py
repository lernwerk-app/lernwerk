# Ton für die Social-Media-Videos: Musik komplett selbst erzeugt (keine fremden Aufnahmen) + Sprecher-Sätze.
# Stil: verspielter Lern-Hip-Hop (Marimba, 808-Bass, Schnipsen, Hi-Hats), 100 BPM, Akkorde je nach „seed“.
# Unter der Stimme wird die Musik automatisch leiser. „ticks“ = Zeitbereiche mit Uhr-Ticken (für Quiz-Countdowns).
# Aufruf: python3 material/social_ton.py auftrag.json ziel.wav
#   auftrag.json = {"len": 20.5, "seed": 3, "voice": [{"t": 0.4, "file": "x.wav"}], "ticks": [[5.0, 8.0]]}
import json, sys, wave
import numpy as np

JOB, OUT = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2]
SR = 48000
LEN = float(JOB['len'])
N = int(LEN * SR)
SEED = int(JOB.get('seed', 1))
rng = np.random.default_rng(SEED)
BPM = 100; B = 60 / BPM

def f(m): return 440 * 2 ** ((m - 69) / 12)
def at(sec): return int(sec * SR)
def env(n, dec): return np.exp(-np.arange(n) / SR / dec)
def add(buf, start, sig):
    end = min(len(buf), start + len(sig))
    if 0 <= start < end: buf[start:end] += sig[:end - start]

def marimba(m, g=.14, dec=.22):
    n = int(.5 * SR); t = np.arange(n) / SR; fr = f(m)
    return g * (np.sin(2 * np.pi * fr * t) * env(n, dec) + .35 * np.sin(2 * np.pi * 4 * fr * t) * env(n, dec / 4)
                + .15 * np.sin(2 * np.pi * 10 * fr * t) * env(n, .01))
def bass808(m, length=.45, g=.5):
    n = int(length * SR); t = np.arange(n) / SR
    fr = f(m) * (1 + .6 * np.exp(-t / .02))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, length * .6)
    x[-int(.02 * SR):] *= np.linspace(1, 0, int(.02 * SR))
    return g * np.tanh(2.2 * x)
def snap(g=1.0):
    n = int(.06 * SR); t = np.arange(n) / SR
    return g * (.4 * np.diff(rng.standard_normal(n + 1)) * env(n, .012) + .25 * np.sin(2 * np.pi * 1900 * t) * env(n, .008))
def hat(open_=False, g=1.0):
    n = int((.16 if open_ else .05) * SR); x = np.diff(np.diff(rng.standard_normal(n + 2)))
    return g * .12 * x * env(n, .05 if open_ else .012)
def pad(notes, n, g=.035):
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f(m) * t) + .3 * np.sin(2 * np.pi * 2 * f(m) * t + .5) for m in notes)
    a = np.minimum(1, t / .3) * np.minimum(1, (n / SR - t) / .3)
    return g * x * a
def tick(g=.3, hoch=True):
    n = int(.03 * SR); t = np.arange(n) / SR
    return g * np.sin(2 * np.pi * (2400 if hoch else 1800) * t) * env(n, .006)

# Akkordfolgen (Grundton, Akkordtöne) – je nach seed eine andere
FOLGEN = [
    [(36, (60, 64, 67)), (33, (57, 60, 64)), (29, (57, 60, 65)), (31, (59, 62, 67))],   # C Am F G
    [(29, (57, 60, 65)), (31, (59, 62, 67)), (33, (57, 60, 64)), (36, (60, 64, 67))],   # F G Am C
    [(33, (57, 60, 64)), (29, (57, 60, 65)), (36, (60, 64, 67)), (31, (59, 62, 67))],   # Am F C G
]
folge = FOLGEN[SEED % len(FOLGEN)]
HOOKS = [[0, 2, 4, 7, 4, 2], [7, 4, 2, 4, 0, 2], [4, 7, 9, 7, 4, 2]]
hook = HOOKS[(SEED // 3) % len(HOOKS)]
DUR = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]  # Dur-Tonleiter in Halbtönen (Index)

drums = np.zeros(N); music = np.zeros(N)
ticks = [tuple(x) for x in JOB.get('ticks', [])]
def in_tick(s): return any(a - .05 <= s < b for a, b in ticks)

takt = 4 * B
k = 0
s = 0.0
while s < LEN:
    root, chord = folge[k % 4]
    if not in_tick(s):
        add(music, at(s), pad(chord, int(takt * SR)))
        # 808 auf 1 und „und“ von 2, Snap auf 2 und 4, Hi-Hats in Achteln
        add(drums, at(s), bass808(root, .5)); add(drums, at(s + 1.5 * B), bass808(root, .3, .35))
        add(drums, at(s + 2.5 * B), bass808(root + (7 if k % 2 else 0), .3, .35))
        for b in (1, 3): add(drums, at(s + b * B), snap())
        for e in range(8): add(drums, at(s + e * B / 2), hat(e == 7, .8 if e % 2 == 0 else .45))
        # Marimba-Melodie aus den Akkordtönen (jeder zweite Takt antwortet eine Oktave tiefer)
        oben = 72 if k % 2 == 0 else 67
        for i, st in enumerate(hook):
            m = oben + DUR[st % len(DUR)] - (12 if chord[0] < 59 and k % 2 else 0)
            add(music, at(s + i * B * (2 / 3)), marimba(m, .12))
    s += takt; k += 1
# Uhr-Ticken in den Quiz-Bereichen (jede halbe Sekunde, abwechselnd hoch/tief), am Ende ein „Ding“
for a, b in ticks:
    t = a; i = 0
    while t < b - .05:
        add(drums, at(t), tick(.45, i % 2 == 0)); t += .5; i += 1
    for j, m in enumerate((79, 84)): add(music, at(b + j * .08), marimba(m, .2, .5))

mix = drums + .9 * music
if JOB.get('voice'):
    voice = np.zeros(N)
    for v in JOB['voice']:
        with wave.open(v['file']) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
            if w.getnchannels() == 2: x = x[::2]
            sr = w.getframerate()
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
        add(voice, at(v['t']), x)
    lev = np.convolve(np.abs(voice), np.ones(int(.05 * SR)) / int(.05 * SR), 'same')
    on = np.convolve((lev > .01).astype(float), np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
    mix = mix * (1 - .6 * np.clip(on, 0, 1))
    voice *= .6 / max(1e-9, np.max(np.abs(voice)))
    mix = mix * .42 / max(1e-9, np.max(np.abs(mix))) + voice
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade) ** 2
mix[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))
mix = np.tanh(1.3 * mix) / np.tanh(1.3)
mix *= .89 / np.max(np.abs(mix))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('  Ton:', OUT, f'{LEN:.1f} s')
