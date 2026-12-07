"""YouTube-safe copy of a finished video: bleeps every spoken "fucking" and censors it in the captions.

usage: python3 ytclean.py <name> <in.mp4> <out.mp4>
Needs <name>.json from tts2.py with its "swears" list (exact times of every spoken "fucking",
written by tts2.py since 2026-12-07). Only the frames where a swear caption is on screen are
re-rendered (?clean=1 -> "F***ING"); the rest of the video is reused as is.
"""
import json, os, sys, subprocess, tempfile, shutil, math
import numpy as np, soundfile as sf

D = os.path.dirname(os.path.abspath(__file__)) + "/"
name, src, dst = sys.argv[1:4]
FPS = 30
meta = json.load(open(D + name + ".json"))
caps = meta["captions"]
for i, c in enumerate(caps):
    c["next"] = caps[i + 1]["start"] if i + 1 < len(caps) else c["end"] + 0.6
swear_caps = [c for c in caps if "FUCK" in c["text"]]
spans = meta.get("swears")
if spans is None: sys.exit(f"{name}.json has no 'swears' list - re-run tts2.py for it (OUTSUF=_chk, same speed) first")
n_spoken = sum(len([w for w in c["text"].split() if "FUCK" in w]) for c in swear_caps)
if len(spans) != n_spoken: sys.exit(f"{name}: {len(spans)} swear timings but {n_spoken} in captions - not bleeping blind")
tmp = tempfile.mkdtemp()

# ---- audio: replace each "fucking" with a 1 kHz bleep (a little padding so no edge of the word leaks)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-c:a", "pcm_f32le", tmp + "/a.wav"], check=True)
audio, sr = sf.read(tmp + "/a.wav", dtype="float32")
for s, e in spans:
    i0, i1 = max(0, int((s - 0.08) * sr)), min(len(audio), int((e + 0.07) * sr)); n = i1 - i0
    tone = 0.3 * np.sin(2 * np.pi * 1000 * np.arange(n) / sr).astype(np.float32)
    r = min(int(0.004 * sr), n // 4); env = np.ones(n, np.float32); env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
    if audio.ndim == 1: audio[i0:i1] = tone * env
    else: audio[i0:i1] = (tone * env)[:, None]
    print(f"bleep {s - 0.08:.2f}-{e + 0.07:.2f}s")
sf.write(tmp + "/clean.wav", audio, sr)

# ---- video: re-render only the frames that show a swear caption, with "F***" captions
ranges = []
for c in swear_caps:
    f0, f1 = int(math.floor(c["start"] * FPS)), min(int(math.ceil(c["next"] * FPS)), int(meta["duration"] * FPS))
    if ranges and f0 <= ranges[-1][1] + 1: ranges[-1][1] = max(ranges[-1][1], f1)
    else: ranges.append([f0, f1])
subprocess.run(["node", D + "ytframes.js", name, tmp + "/f", ",".join(f"{a}-{b}" for a, b in ranges)], check=True)
inputs, filt, last = ["-i", src], [], "0:v"
for i, (a, b) in enumerate(ranges):
    seq = tmp + f"/r{i}"; os.makedirs(seq)
    for j, f in enumerate(range(a, b + 1)): os.link(f"{tmp}/f/{f}.jpg", f"{seq}/{j:05d}.jpg")
    inputs += ["-framerate", str(FPS), "-itsoffset", f"{a / FPS:.4f}", "-i", f"{seq}/%05d.jpg"]
    filt.append(f"[{last}][{i + 1}:v]overlay=0:0:eof_action=pass:enable='between(t,{(a - 0.5) / FPS:.4f},{(b + 0.5) / FPS:.4f})'[v{i}]")
    last = f"v{i}"
inputs += ["-i", tmp + "/clean.wav"]
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filt),
                "-map", f"[{last}]", "-map", f"{len(ranges) + 1}:a", "-c:v", "libx264", "-preset", "veryfast", "-b:v", "1650k",
                "-maxrate", "2000k", "-bufsize", "4000k", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
                "-movflags", "+faststart", dst], check=True)
shutil.rmtree(tmp)
print("wrote", dst)
