# Musik für den Werbe-Spot (8 s, 120 BPM = 4 Takte) – komplett selbst erzeugt, keine fremden Aufnahmen.
# Aufbau (1 Schlag = 0,5 s):
#   Takt 1  Am   Bass, Kick, Arpeggio        → „Besser lernen.“
#   Takt 2  F    + Klatschen                 → „Ohne Konto. Ohne Werbung.“
#   Takt 3  G    + Rauschen steigt an        → App-Bilder, ein Schnitt pro Schlag
#   Schlag 11,5  kurze Pause (alles still)
#   Takt 4  C    Akkord-Schlag + Becken, klingt aus → Logo „LernWerk“
# Aufruf: python3 video/spot_musik.py <ziel.wav>
import sys, wave
import numpy as np

SR = 48000
BPM = 120
B = 60 / BPM            # ein Schlag in Sekunden
LEN = 16 * B            # 8 s
N = int(LEN * SR)
rng = np.random.default_rng(7)  # fester Startwert: jedes Mal dieselbe Musik

def f(m): return 440 * 2 ** ((m - 69) / 12)
def at(beat): return int(beat * B * SR)
def env(n, dec): return np.exp(-np.arange(n) / SR / dec)
def lowpass(x, a):  # einfacher Tiefpass (ein Pol)
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def add(buf, start, sig):
    end = min(len(buf), start + len(sig))
    if start < end: buf[start:end] += sig[:end - start]

drums = np.zeros(N); music = np.zeros(N)

# --- Schlagzeug ---
def kick(gain=1.0):
    n = int(.35 * SR); t = np.arange(n) / SR
    fr = 45 + 110 * np.exp(-t / .045)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    return gain * (np.sin(ph) * env(n, .16) + .3 * rng.standard_normal(n) * env(n, .004))
def clap():
    n = int(.25 * SR); x = np.diff(rng.standard_normal(n + 1)) * .5
    e = np.zeros(n)
    for d in (0, .011, .022): e[int(d * SR):] += env(n - int(d * SR), .012 if d < .02 else .09)
    return .5 * x * e
def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); x = np.diff(np.diff(rng.standard_normal(n + 2)))
    return .12 * x * env(n, .05 if open_ else .012)

for b in range(12):                       # Kick auf jedem Schlag bis zur Pause
    add(drums, at(b), kick())
    add(drums, at(b + .5), hat(b % 2 == 1))
    if b >= 4 and b % 2 == 1: add(drums, at(b), clap())
for b in (10.75, 11.0, 11.25):            # kleiner Wirbel vor der Pause
    add(drums, at(b), .6 * clap())

# --- Bass und Arpeggio (Am | F | G) ---
CH = [(45, [69, 72, 76, 81]), (41, [65, 69, 72, 77]), (43, [67, 71, 74, 79])]
def saw(freq, n, harm=8):
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, harm + 1))
for bar, (root, arp) in enumerate(CH):
    for e in range(8):                    # Bass in Achteln
        st = at(bar * 4 + e * .5); n = int(.24 * SR)
        add(music, st, .32 * lowpass(saw(f(root), n), .08) * env(n, .12))
    for s in range(16):                   # Arpeggio in Sechzehnteln
        m = arp[[0, 1, 2, 3, 2, 1, 2, 3][s % 8]]; n = int(.2 * SR)
        tone = (np.sin(2 * np.pi * f(m) * np.arange(n) / SR) + .3 * np.sin(4 * np.pi * f(m) * np.arange(n) / SR)) * env(n, .07)
        g = .1 + .05 * (bar == 2)
        add(music, at(bar * 4 + s * .25), g * tone)
        add(music, at(bar * 4 + s * .25 + .75), .35 * g * tone)   # Echo (punktierte Achtel)

# Rauschen steigt in Takt 3 an
st, en = at(8), at(11.5); n = en - st
nz = lowpass(rng.standard_normal(n), .02) * 3
music[st:en] += .25 * nz * np.linspace(0, 1, n) ** 2

# „Pumpen“: Musik wird bei jedem Kick kurz leiser
duck = np.ones(N)
for b in range(12):
    s = at(b); n = min(int(.3 * SR), N - s)
    duck[s:s + n] = 1 - .55 * env(n, .07)
music *= duck

# Pause von Schlag 11,5 bis 12: alles still
music[at(11.5):at(12)] = 0; drums[at(11.5):at(12)] = 0

# --- Schluss: C-Dur-Schlag, Becken, tiefer Bumm ---
n = N - at(12); t = np.arange(n) / SR
stab = sum(saw(f(m), n, 6) for m in (60, 64, 67, 72)) * .09 * env(n, .9)
stab += .35 * np.sin(2 * np.pi * f(36) * t) * env(n, 1.2)
crash = .18 * np.diff(rng.standard_normal(n + 1)) * env(n, .9)
add(music, at(12), stab); add(drums, at(12), crash); add(drums, at(12), 1.3 * kick())
for b in (13, 14):                         # zwei leise Nachschläge
    add(music, at(b), .25 * sum(saw(f(m), int(.4 * SR), 6) for m in (72, 76, 79)) * .09 * env(int(.4 * SR), .15))

mix = drums + music
fade = int(.35 * SR); mix[-fade:] *= np.linspace(1, 0, fade) ** 2   # sauberes Ende genau bei 8,0 s
mix = np.tanh(1.4 * mix) / np.tanh(1.4)
mix *= .89 / np.max(np.abs(mix))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('fertig:', sys.argv[1], f'{LEN:.1f} s')
