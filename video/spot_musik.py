# Ton für die Werbe-Spots – Musik komplett selbst erzeugt, Stimme lokal mit Piper (Thorsten, CC0).
# Tempo 120 BPM: 1 Schlag = 0,5 s.
#   spot   (8 s, ohne Stimme)  Am | F | G | Pause | C-Schlag, klingt aus
#   stimme (10 s, mit Stimme)  wie „spot“, danach 2 Takte C – Am leise weiter, unter der Stimme
#   kurz   (2 s, mit Stimme)   C-Schlag, Kick auf jedem Schlag, „LernWerk. Besser lernen.“
#   klick  (7 s, mit Stimme)   Uhr tickt (Morgen Test?) · Maus-Klick auf Schlag 3,5 · ab Schlag 4 volle Musik ·
#                              Schlag 8 „Klick – und kapiert!“ · Schlag 10 Logo
# Unter der Stimme wird die Musik automatisch leiser.
# Aufruf: python3 video/spot_musik.py <spot|stimme|kurz|klick> <ziel.wav> [<stimmen.json>]
#   stimmen.json = [{"beat": 0, "file": "x.wav"}, ...]  (wann welcher Satz beginnt)
import json, sys, wave
import numpy as np

MODE, OUT = sys.argv[1], sys.argv[2]
VOICE = json.load(open(sys.argv[3], encoding='utf-8')) if len(sys.argv) > 3 else []
SR = 48000
B = 0.5
BEATS = {'spot': 16, 'stimme': 20, 'kurz': 4, 'klick': 14}[MODE]
N = int(BEATS * B * SR)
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

# --- Klänge ---
def kick(gain=1.0):
    n = int(.35 * SR); t = np.arange(n) / SR
    fr = 45 + 110 * np.exp(-t / .045)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    return gain * (np.sin(ph) * env(n, .16) + .3 * rng.standard_normal(n) * env(n, .004))
def clap(g=1.0):
    n = int(.25 * SR); x = np.diff(rng.standard_normal(n + 1)) * .5
    e = np.zeros(n)
    for d in (0, .011, .022): e[int(d * SR):] += env(n - int(d * SR), .012 if d < .02 else .09)
    return g * .5 * x * e
def hat(open_=False, g=1.0):
    n = int((.18 if open_ else .05) * SR); x = np.diff(np.diff(rng.standard_normal(n + 2)))
    return g * .12 * x * env(n, .05 if open_ else .012)
def saw(freq, n, harm=8):
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, harm + 1))
def bass(root, beat0, count, g=.32):
    for e in range(count):
        n = int(.24 * SR); add(music, at(beat0 + e * .5), g * lowpass(saw(f(root), n), .08) * env(n, .12))
def arp(notes, beat0, count, g=.1):
    for s in range(count):
        m = notes[[0, 1, 2, 3, 2, 1, 2, 3][s % 8]]; n = int(.2 * SR); t = np.arange(n) / SR
        tone = (np.sin(2 * np.pi * f(m) * t) + .3 * np.sin(4 * np.pi * f(m) * t)) * env(n, .07)
        add(music, at(beat0 + s * .25), g * tone); add(music, at(beat0 + s * .25 + .75), .35 * g * tone)  # Echo
def stab(beat, notes=(60, 64, 67, 72), dec=.9, g=.09, root=36):
    n = N - at(beat); t = np.arange(n) / SR
    add(music, at(beat), sum(saw(f(m), n, 6) for m in notes) * g * env(n, dec) + .35 * np.sin(2 * np.pi * f(root) * t) * env(n, dec * 1.3))
    add(drums, at(beat), .18 * np.diff(rng.standard_normal(n + 1)) * env(n, dec)); add(drums, at(beat), 1.3 * kick())
kicks = []

if MODE in ('spot', 'stimme'):
    for b in range(12):
        add(drums, at(b), kick()); kicks.append(b)
        add(drums, at(b + .5), hat(b % 2 == 1))
        if b >= 4 and b % 2 == 1: add(drums, at(b), clap())
    for b in (10.75, 11.0, 11.25): add(drums, at(b), clap(.6))
    for bar, (root, notes) in enumerate([(45, [69, 72, 76, 81]), (41, [65, 69, 72, 77]), (43, [67, 71, 74, 79])]):
        bass(root, bar * 4, 8); arp(notes, bar * 4, 16, .1 + .05 * (bar == 2))
    st, en = at(8), at(11.5)
    music[st:en] += .25 * lowpass(rng.standard_normal(en - st), .02) * 3 * np.linspace(0, 1, en - st) ** 2
    music[at(11.5):at(12)] = 0; drums[at(11.5):at(12)] = 0       # Pause vor dem Logo
    stab(12)
    if MODE == 'spot':
        for b in (13, 14):
            n = int(.4 * SR); add(music, at(b), .25 * sum(saw(f(m), n, 6) for m in (72, 76, 79)) * .09 * env(n, .15))
    else:  # zwei Takte leise weiter (C | Am), damit die Stimme Platz hat
        for b in range(13, 20):
            add(drums, at(b), kick(.55)); kicks.append(b); add(drums, at(b + .5), hat(b % 2 == 1, .7))
        bass(36, 13, 6, .22); bass(45, 16, 6, .22)
        arp([60, 64, 67, 72], 13, 12, .06); arp([57, 60, 64, 69], 16, 12, .06)
        stab(18, (64, 67, 72, 76), .5, .05, 36)
elif MODE == 'klick':
    # Schläge 0–3,5: nur Uhr-Ticken und ein tiefer Ton (Spannung)
    for b in range(8):
        n = int(.03 * SR); t = np.arange(n) / SR
        add(drums, at(b * .5), (.35 if b % 2 == 0 else .2) * np.sin(2 * np.pi * (2400 if b % 2 == 0 else 1800) * t) * env(n, .006))
    n = at(4); add(music, 0, .25 * lowpass(saw(f(40), n), .03) * np.minimum(1, np.arange(n) / (.4 * SR)))
    # Maus-Klick genau auf Schlag 3,5
    n = int(.04 * SR); t = np.arange(n) / SR
    add(drums, at(3.5), .9 * (np.sin(2 * np.pi * 3200 * t) * env(n, .004) + .5 * np.diff(rng.standard_normal(n + 1)) * env(n, .003)))
    add(drums, at(3.5) + int(.045 * SR), .5 * np.sin(2 * np.pi * 2600 * t) * env(n, .003))
    # Schlag 4–7,5: volle Musik (C | Am), ein Bild pro Schlag
    stab(4, dec=.35)
    for b in range(4, 8):
        if b > 4: add(drums, at(b), kick()); kicks.append(b)
        add(drums, at(b + .5), hat(b % 2 == 1))
        if b % 2 == 1: add(drums, at(b), clap())
    kicks.append(4)
    bass(48, 4, 4); bass(45, 6, 4)
    arp([72, 76, 79, 84], 4, 8, .1); arp([69, 72, 76, 81], 6, 8, .1)
    for b in (7.5, 7.75): add(drums, at(b), clap(.6))
    # Schlag 8–9,5: „Klick – und kapiert!“ – zwei harte Schläge
    stab(8, (60, 64, 67, 72), .25, .08, 36)
    add(drums, at(9), kick()); kicks.append(9); add(drums, at(9), clap())
    bass(41, 8, 4, .25)
    # Schlag 10: Logo – großer Schlag, klingt aus, leise Kicks darunter
    stab(10, (60, 64, 67, 72, 76), .9, .08, 36)
    for b in (11, 12, 13): add(drums, at(b), kick(.45)); kicks.append(b); add(drums, at(b + .5), hat(True, .6))
else:  # kurz: 2 s
    stab(0, dec=.6)
    for b in range(1, 4): add(drums, at(b), kick(.7)); kicks.append(b)
    for b in range(4): add(drums, at(b + .5), hat(True, .8))
    add(drums, at(1), clap(.7)); add(drums, at(3), clap(.7))
    arp([72, 76, 79, 84], 0, 8, .07)
    stab(2, (67, 72, 76, 79), .4, .05, 43)

# „Pumpen“: Musik wird bei jedem Kick kurz leiser
duck = np.ones(N)
for b in kicks:
    s = at(b); n = min(int(.3 * SR), N - s); duck[s:s + n] = 1 - .55 * env(n, .07)
music *= duck
mix = drums + music

# Stimme einsetzen; Musik darunter leiser (mit kurzem Vor- und Nachlauf)
if VOICE:
    voice = np.zeros(N)
    for v in VOICE:
        with wave.open(v['file']) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
            if w.getnchannels() == 2: x = x[::2]
            sr = w.getframerate()
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)  # auf 48 kHz
        add(voice, at(v['beat']), x)
    lev = np.convolve(np.abs(voice), np.ones(int(.05 * SR)) / int(.05 * SR), 'same')
    on = (lev > .01).astype(float)
    on = np.convolve(on, np.ones(int(.12 * SR)) / int(.12 * SR), 'same')  # weich ein- und ausblenden
    mix = mix * (1 - .55 * np.clip(on, 0, 1))
    voice *= .55 / max(1e-9, np.max(np.abs(voice)))
    mix = mix * .55 / max(1e-9, np.max(np.abs(mix))) + voice

fade = int(.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade) ** 2   # sauberes Ende
mix = np.tanh(1.4 * mix) / np.tanh(1.4)
mix *= .89 / np.max(np.abs(mix))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('fertig:', OUT, f'{BEATS * B:.1f} s')
