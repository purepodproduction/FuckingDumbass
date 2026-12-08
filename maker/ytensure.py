"""Make sure videos_yt/<file> (the bleeped YouTube copy) exists for a queue video. Never gives up:

usage (from maker/): python3 ytensure.py videos/<n>-<slug>.mp4 [...]

1. If videos_yt/<same name> exists, nothing to do.
2. Find the video's timing file (<name>.json, matched by the entry's "name" in queue.json or by duration).
3. If it has no exact "swears" timings, re-run tts2.py (OUTSUF=_chk) at the speed that reproduces the
   same captions and copy the timings over.
4. Run ytclean.py. If exact timings still can't be had, bleep each whole caption chunk that contains
   the swear (over-bleeps a word or two, but is always safe for YouTube).
Prints one line per video: OK / MADE / MADE (whole-chunk bleep).
"""
import glob, json, math, os, subprocess, sys

M = os.path.dirname(os.path.abspath(__file__)) + "/"
R = os.path.dirname(M.rstrip("/")) + "/"

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

def timing_files():
    return [p for p in glob.glob(M + "*.json")
            if not any(x in os.path.basename(p) for x in ("_chk", "scripts", "package"))]

def find_name(video):
    q = json.load(open(R + "queue.json"))["videos"]
    e = next((e for e in q if e["file"] == video), {})
    if e.get("name") and os.path.exists(M + e["name"] + ".json"): return e["name"]
    # the render has ceil(duration * 30) frames, so the frame count pins down the timing file
    frames = round(dur(R + video) * 30)
    c = [os.path.basename(p)[:-5] for p in timing_files() if math.ceil(json.load(open(p))["duration"] * 30 - 1e-6) == frames]
    return c[0] if len(c) == 1 else None

def reproduce(name):
    """Find the tts2 speed that reproduces <name>.json exactly; copy its swear timings in. True on success."""
    want = json.load(open(M + name + ".json"))
    scripts = [os.path.basename(p) for p in sorted(glob.glob(M + "scripts*.json")) if name in json.load(open(p))]
    if not scripts: return False
    tried = {}; b = 0.8
    for _ in range(6):
        env = dict(os.environ, OUTSUF="_chk", SCRIPTS=scripts[-1], PROVIDER="kokoro")  # old Kokoro videos: never re-voice via ElevenLabs
        subprocess.run(["python3", "tts2.py", str(b), name], cwd=M, env=env, capture_output=True)
        got = json.load(open(M + name + "_chk.json")); tried[b] = got["duration"]
        if abs(got["duration"] - want["duration"]) < 0.0015:
            if got["captions"] != want["captions"]: return False
            want["swears"] = got["swears"]; json.dump(want, open(M + name + ".json", "w"), indent=1); return True
        ks = sorted(tried)
        if len(ks) >= 2:
            b1, b2 = ks[0], ks[-1]; c = (tried[b1] - tried[b2]) / (1 / b1 - 1 / b2); a = tried[b1] - c / b1
            nb = round(c / (want["duration"] - a), 2)
        else: nb = round(b * got["duration"] / want["duration"], 2)
        if nb in tried or not 0.5 <= nb <= 2.0: nb = round(b + (0.01 if got["duration"] > want["duration"] else -0.01), 2)
        b = nb
    return False

def chunk_fallback(name):
    """No exact timings: bleep each whole caption chunk containing the swear."""
    meta = json.load(open(M + name + ".json"))
    meta["swears"] = [[c["start"], c["end"]] for c in meta["captions"] for w in c["text"].split() if "FUCK" in w]
    meta["swears_approx"] = True
    json.dump(meta, open(M + name + ".json", "w"), indent=1)

for video in sys.argv[1:]:
    out = R + "videos_yt/" + os.path.basename(video)
    if os.path.exists(out): print(video, "OK"); continue
    os.makedirs(R + "videos_yt", exist_ok=True)
    name = find_name(video); how = "MADE"
    if name is None:
        sys.exit(f"{video}: no timing file found - cannot make a YouTube copy")
    meta = json.load(open(M + name + ".json"))
    if "swears" not in meta and not reproduce(name):
        chunk_fallback(name); how = "MADE (whole-chunk bleep)"
    subprocess.run(["python3", "ytclean.py", name, R + video, out], cwd=M, check=True)
    print(video, how, flush=True)
