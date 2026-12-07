"""Sprechertext → WAV-Dateien mit Piper (läuft komplett lokal).

Aufruf: python3 tts.py MODELL.onnx AUFTRAG.json
AUFTRAG.json = [{"text": "...", "file": "/pfad/x.wav"}, ...]
Vor jedem Satz wird der Zufall fest eingestellt und die Stimme neu geladen,
damit jeder Lauf genau dieselbe Aufnahme ergibt.
"""
import json
import sys
import wave

import onnxruntime
from piper_tts import PiperVoice, SynthesisConfig

model, job = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))
for item in job:
    onnxruntime.set_seed(7)
    voice = PiperVoice.load(model)
    with wave.open(item['file'], 'wb') as w:
        voice.synthesize_wav(item['text'], w, syn_config=SynthesisConfig(length_scale=1.06))
    print('  Stimme:', item['text'][:60])
