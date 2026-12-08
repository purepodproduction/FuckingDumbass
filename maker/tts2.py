import json, sys, subprocess, os
import numpy as np, soundfile as sf

import pathlib
D = str(pathlib.Path(__file__).resolve().parent) + "/"

# ElevenLabs narration (maker/voice.json): when a voice is selected, every script goes through eleven.py.
# Scripts it can't do (no key / unreachable / out of credits) fall through to Kokoro below if
# voice.json "fallback" is "kokoro", or stop the run if it is "stop".
if os.environ.get("PROVIDER", "") != "kokoro":
    import eleven
    if eleven.active():
        _scripts = json.load(open(D + os.environ.get("SCRIPTS", "scripts2.json")))
        _only = sys.argv[2:] or None
        _left = []
        for _n, _ch in _scripts.items():
            if _only and _n not in _only: continue
            try:
                eleven.make(_n, _ch, os.environ.get("OUTSUF", ""))
            except Exception as e:
                print(f"ELEVENLABS FAILED for {_n}: {e}", file=sys.stderr, flush=True)
                if eleven.config().get("fallback") != "kokoro": sys.exit(1)
                _left.append(_n)
        if not _left: sys.exit(0)
        print("Falling back to Kokoro for:", " ".join(_left), file=sys.stderr, flush=True)
        sys.argv = sys.argv[:2] + _left

from kokoro_onnx import Kokoro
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
# STYLE=punchy (default): fast, flowing setup lines, slower/louder swear punchlines with a beat before them.
# STYLE=classic: the original sentence-by-sentence pacing.
STYLE = os.environ.get("STYLE", "punchy")
# INTONATION>1 widens George's pitch swings (WORLD vocoder, timbre unchanged). 1.0 = off.
INTON = float(os.environ.get("INTONATION", "1.0"))

import re
def say(text):  # spoken form: "dumbass" has a silent b
    return re.sub(r"(?i)dumbass", "dummass", text)

def tts(text, speed, spans=None):
    """spans: if a list is given, the sample spans of each spoken "fucking" in the result are appended to it."""
    a, sr = k.create(say(text), voice=VOICE, speed=speed, lang=LANG)
    pos = np.arange(len(a))  # pos[i] = index in k.create's output of result sample i
    a, pos = trim(a, pos=pos)
    if STYLE == "punchy": a, pos = squeeze(a, pos=pos)
    if spans is not None:
        from swears import swear_spans
        for s0, s1 in swear_spans(k, say(text), VOICE, speed, LANG, os.environ.get("MODEL", "kokoro_fp32.onnx")):
            hit = np.where((pos >= s0) & (pos < s1))[0]
            if len(hit): spans.append((int(hit[0]), int(hit[-1]) + 1))
    return a

def squeeze(a, maxgap=0.11, thr=0.008, pos=None):
    """Shorten silences inside a phrase to at most `maxgap` s so lines run together."""
    loud = np.abs(a) > thr; n = len(a); win = 240
    env = np.convolve(loud.astype(float), np.ones(win), "same") > 0
    out, op, i, keep = [], [], 0, int(maxgap * SR)
    while i < n:
        j = i
        while j < n and env[j] == env[i]: j += 1
        ix = np.arange(i, j)
        if not env[i] and j < n and i > 0 and len(ix) > keep:
            h = keep // 2; ix = np.concatenate([ix[:h], ix[-h:]])
        out.append(a[ix]); op.append(ix); i = j
    ix = np.concatenate(op)
    return (np.concatenate(out), pos[ix]) if pos is not None else np.concatenate(out)

def trim(a, thr=0.008, pos=None):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return (a, pos) if pos is not None else a
    sl = slice(max(0, idx[0] - 240), idx[-1] + 2400)  # keep word tails so endings aren't clipped
    return (a[sl], pos[sl]) if pos is not None else a[sl]

def pitch(a, ratio, tempo=1.0):
    i, o = D + f"_pi{os.getpid()}.wav", D + f"_po{os.getpid()}.wav"
    sf.write(i, a, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", f"rubberband=pitch={ratio}:tempo={tempo}:formant=preserved", o], check=True)
    b, _ = sf.read(o); return b.astype(np.float32)

def inton(a, k, shift=0.0):
    """Scale pitch movement around the segment's median by k and shift by `shift` semitones."""
    if k == 1.0 and shift == 0.0: return a
    import pyworld as pw
    x = a.astype(np.float64)
    f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=400, frame_period=5.0)
    sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
    v = f0 > 0
    if v.sum() < 5: return a
    lf = np.log2(f0[v]); m = np.median(lf)
    f0[v] = 2 ** (m + (lf - m) * k + shift / 12)
    y = pw.synthesize(f0, sp, ap, SR, frame_period=5.0)[: len(a)]
    return (y * (np.abs(a).max() / max(np.abs(y).max(), 1e-6))).astype(np.float32)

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
    if STYLE == "punchy":
        # kinds: setup (fast, flows into the next setup sentence), punch (has "fucking"), beat (dumbass beat), final
        def kind(s, flag):
            j = " ".join(s)
            if j.startswith("So you're"): return "final"
            if flag == 3: return "beat"
            return "punch" if re.search(r"(?i)\bfuck", j) else "setup"
        merged = []
        for s_, flag in segs:
            kd = kind(s_, flag)
            if kd == "setup" and merged and merged[-1][2] == "setup" and merged[-1][3] < 2:
                merged[-1] = (merged[-1][0] + s_, flag, "setup", merged[-1][3] + 1)
            else:
                merged.append((list(s_), flag, kd, 1))
        segs = merged
    out = [np.zeros(int(0.3 * SR), np.float32)]; t = 0.3; timing = []; swears = []
    for i, seg in enumerate(segs):
        s, flag = seg[0], seg[1]
        kd = seg[2] if STYLE == "punchy" else None
        if kd:
            sp = BASE * {"setup": 1.12, "punch": 0.96, "beat": 0.9, "final": 0.86}[kd]
        else:
            sp = BASE * {1: 1.0, 3: 0.88}[flag]
        text = " ".join(s)
        if kd == "setup" and len(s) > 1:  # run merged setup sentences together: "car. You" -> "car, you"
            text = re.sub(r"\.\s+([A-Z])(?!\w*'s\b)", lambda m: ", " + (m.group(1) if m.group(1) == "I" else m.group(1).lower()), text)
        sw = []
        a = tts(text, sp, sw)
        swears += [[round(t + x / SR, 3), round(t + y / SR, 3)] for x, y in sw]
        if PUP != 1.0: a = pitch(a, PUP, 1.0)  # no pitch effect on the dumbass beat: it sounded robotic
        if kd:
            a = inton(a, INTON * (1.15 if kd == "punch" and INTON > 1 else 1.0), 1.0 if kd == "punch" and INTON > 1 else 0.0)
            if kd in ("punch", "final"): a = a * 10 ** (2.0 / 20)  # punchlines land a bit louder
        a = fade(a)
        dur = len(a) / SR
        ws = [len(tts(x, sp)) for x in s] if len(s) > 1 else [1]
        tot = sum(ws); acc = t
        for x, w in zip(s, ws):
            d = dur * w / tot
            timing.append({"text": x.rstrip(".,").upper(), "start": round(acc, 3), "end": round(acc + d, 3)})
            acc += d
        if kd:
            nxt = segs[i + 1][2] if i + 1 < len(segs) else None
            gap = {"setup": 0.04, "punch": 0.2, "beat": 0.25, "final": 0.0}[kd]
            if nxt in ("punch",) and kd == "setup": gap = 0.12   # small beat before a punchline
            if nxt == "final": gap = 0.45
        else:
            gap = {1: 0.1, 3: 0.3}[flag]
            if i + 1 < len(segs) and segs[i + 1][0][0].startswith("So you're"): gap = 0.35
        out += [a, np.zeros(int(gap * SR), np.float32)]
        t += dur + gap
    out.append(np.zeros(int(1.0 * SR), np.float32))
    full = np.concatenate(out)
    sf.write(D + f"{name}_voice{OUTSUF}.wav", full, SR)
    json.dump({"duration": round(len(full) / SR, 3), "captions": timing, "swears": swears, "provider": "kokoro:" + VSPEC}, open(D + f"{name}{OUTSUF}.json", "w"), indent=1)
    print(name, round(len(full) / SR, 2))
