import json, sys, subprocess, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

import pathlib
D = str(pathlib.Path(__file__).resolve().parent) + "/"
k = Kokoro(D + "tts/" + os.environ.get("MODEL", "kokoro_fp32.onnx"), D + "tts/voices.bin")
SR = 24000
BASE = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
only = sys.argv[2:] or None

def style(name): return k.get_voice_style(name)
VSPEC = os.environ.get("VOICE", "bm_george:1")
LANG = "en-gb" if VSPEC.startswith("b") else "en-us"
VOICE = sum(float(w) * style(n) for n, w in (p.split(":") for p in VSPEC.split(",")))
PUP = float(os.environ.get("PITCHUP", "1.0"))
OUTSUF = os.environ.get("OUTSUF", "")

import re
def say(text):  # spoken form: "dumbass" has a silent b
    return re.sub(r"(?i)dumbass", "dummass", text)

def tts(text, speed):
    a, sr = k.create(say(text), voice=VOICE, speed=speed, lang=LANG)
    return trim(a)

def trim(a, thr=0.008):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    return a[max(0, idx[0] - 240): idx[-1] + 2400]  # keep word tails so endings aren't clipped

def pitch(a, ratio, tempo=1.0):
    i, o = D + f"_pi{os.getpid()}.wav", D + f"_po{os.getpid()}.wav"
    sf.write(i, a, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", f"rubberband=pitch={ratio}:tempo={tempo}:formant=preserved", o], check=True)
    b, _ = sf.read(o); return b.astype(np.float32)

def fade(a, n=480):
    a = a.copy(); r = np.linspace(0, 1, n); a[:n] *= r; a[-n:] *= r[::-1]; return a

scripts = json.load(open(D + "" + os.environ.get("SCRIPTS", "scripts2.json")))
for name, chunks in scripts.items():
    if only and name not in only: continue
    segs, cur = [], []
    for text, flag in chunks:
        cur.append(text)
        # "So you," (2) runs straight into "being a fucking dumbass," (3) as one smooth phrase
        if flag and flag != 2: segs.append((cur, flag)); cur = []
    out = [np.zeros(int(0.3 * SR), np.float32)]; t = 0.3; timing = []
    for i, (s, flag) in enumerate(segs):
        sp = BASE * {1: 1.0, 3: 0.88}[flag]
        a = tts(" ".join(s), sp)
        if PUP != 1.0: a = pitch(a, PUP, 1.0)  # no pitch effect on the dumbass beat: it sounded robotic
        a = fade(a)
        dur = len(a) / SR
        ws = [len(tts(x, sp)) for x in s] if len(s) > 1 else [1]
        tot = sum(ws); acc = t
        for x, w in zip(s, ws):
            d = dur * w / tot
            timing.append({"text": x.rstrip(".,").upper(), "start": round(acc, 3), "end": round(acc + d, 3)})
            acc += d
        gap = {1: 0.1, 3: 0.3}[flag]
        if i + 1 < len(segs) and segs[i + 1][0][0].startswith("So you're"): gap = 0.35
        out += [a, np.zeros(int(gap * SR), np.float32)]
        t += dur + gap
    out.append(np.zeros(int(1.0 * SR), np.float32))
    full = np.concatenate(out)
    sf.write(D + f"{name}_voice{OUTSUF}.wav", full, SR)
    json.dump({"duration": round(len(full) / SR, 3), "captions": timing}, open(D + f"{name}{OUTSUF}.json", "w"), indent=1)
    print(name, round(len(full) / SR, 2))
