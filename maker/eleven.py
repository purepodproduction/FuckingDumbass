"""ElevenLabs narration for the Fucking Clueless pipeline.

tts2.py hands off to this module when maker/voice.json has "provider": "elevenlabs" and a
"selected" voice. It writes the same two files Kokoro did, so render.js / make.sh / ytclean.py /
ytensure.py work unchanged:
  <name>_voice<OUTSUF>.wav  24 kHz mono narration (0.3 s lead-in, 1.0 s tail)
  <name><OUTSUF>.json        {"duration", "captions": [{text,start,end}], "swears": [[s,e]], "provider"}
Caption and swear times come from ElevenLabs' character-level timestamps of the real audio, and
main.js starts each shot on its caption, so captions and animation follow the actual delivery.

API key: preferably a network secret on the cloud environment (host api.elevenlabs.io, header xi-api-key, no prefix):
the agent proxy adds it to each request, so the key never enters the session. ELEVENLABS_API_KEY in the
environment still works if set. Never write the key to the repo or logs.
API usage: one request per video (the whole script in one go, which also keeps the delivery
consistent). Results are cached in maker/tts_cache/ by a hash of voice + model + settings + text, so
re-running tts2.py for the same script (make.sh after the preview, ytensure.py) costs nothing.
Network errors are retried once; 4xx errors (bad key, out of credits) are never retried.

CLI (from maker/):  python3 eleven.py --quota      remaining characters this billing period
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request, urllib.error
import numpy as np, soundfile as sf

D = os.path.dirname(os.path.abspath(__file__)) + "/"
API = "https://api.elevenlabs.io/v1"
SR = 24000
LEAD, TAIL = 0.3, 1.0


def config():
    return json.load(open(D + "voice.json"))


def active():
    """True when the pipeline should narrate with ElevenLabs."""
    try:
        c = config()
    except FileNotFoundError:
        return False
    return c.get("provider") == "elevenlabs" and bool(c.get("selected"))


def _key():
    """The key from ELEVENLABS_API_KEY, or None when a network secret on the environment adds it instead."""
    return os.environ.get("ELEVENLABS_API_KEY", "").strip() or None


def _req(method, path, body=None, tries=2):
    data = json.dumps(body).encode() if body is not None else None
    for i in range(tries):
        r = urllib.request.Request(API + path, data=data, method=method,
                                   headers={**({"xi-api-key": _key()} if _key() else {}), "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(r, timeout=180) as resp:
                return json.loads(resp.read())
        except urllib.error.HTTPError as e:
            msg = e.read()[:300].decode("utf-8", "replace")
            if e.code < 500 or i == tries - 1:  # 4xx = key/credits/input problem: retrying only wastes credits
                raise RuntimeError(f"ElevenLabs HTTP {e.code}: {msg}") from None
        except (urllib.error.URLError, TimeoutError) as e:
            if i == tries - 1:
                raise RuntimeError(f"ElevenLabs unreachable: {e}") from None


def quota():
    s = _req("GET", "/user/subscription")
    return s["character_limit"] - s["character_count"], s


def style_of(c):
    return c["styles"][c["selected"]]


def build_text(chunks, st):
    """Join the script's chunks into one prompt with the chosen style's audio tags.
    Returns (text, [(chunk_text, char_start, char_end)])."""
    parts, spans, pos = [], [], 0
    beat_i = next((i for i, (t, f) in enumerate(chunks) if f == 2), None)
    final_i = next((i for i in range(len(chunks) - 1, -1, -1) if chunks[i][0].startswith("So you're")), None)
    # the reveal = the last sentence before the final line (e.g. "She's in your fucking hair.")
    reveal_i = None
    if final_i:
        k = final_i - 1
        while k > 0 and chunks[k - 1][1] == 0: k -= 1
        reveal_i = k if k != beat_i else None

    def add(s):
        nonlocal pos
        parts.append(s); pos += len(s)

    for i, (t, _f) in enumerate(chunks):
        tag = (st.get("start") if i == 0 else st.get("beat") if i == beat_i else
               st.get("reveal") if i == reveal_i else st.get("final") if i == final_i else None)
        if pos: add(" ")
        if tag: add(tag + " ")
        spans.append((t, pos, pos + len(t)))
        add(t)
    return "".join(parts), spans


def _cache_paths(c, st, text):
    h = hashlib.sha256(json.dumps([c["voice_id"], st.get("model_id", c["model_id"]), st.get("voice_settings"), text],
                                  sort_keys=True).encode()).hexdigest()[:20]
    os.makedirs(D + "tts_cache", exist_ok=True)
    return D + f"tts_cache/{h}.mp3", D + f"tts_cache/{h}.json"


def synth(text, c, st):
    """Return (mp3 path, alignment dict); uses the cache when possible."""
    mp3, aj = _cache_paths(c, st, text)
    if os.path.exists(mp3) and os.path.exists(aj):
        return mp3, json.load(open(aj))
    body = {"text": text, "model_id": st.get("model_id", c["model_id"])}
    if st.get("voice_settings"): body["voice_settings"] = st["voice_settings"]
    r = _req("POST", f"/text-to-speech/{c['voice_id']}/with-timestamps?output_format=mp3_44100_128", body)
    al = r.get("alignment") or r.get("normalized_alignment")
    if not al or not r.get("audio_base64"):
        raise RuntimeError("ElevenLabs response had no audio/alignment")
    open(mp3, "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(al, open(aj, "w"))
    return mp3, al


def _locate(spans, al):
    """Map each chunk to (start, end) seconds using the character alignment. Works whether or not
    the alignment includes the audio-tag characters (found by sequential search, not by index)."""
    chars = al["characters"]; st_ = al["character_start_times_seconds"]; en_ = al["character_end_times_seconds"]
    s = "".join(chars)
    if len(s) != len(chars):  # multi-char entries: fall back to a per-character string
        chars = list(s); st_ = st_[:len(chars)]; en_ = en_[:len(chars)]
    out, cur = [], 0
    for t, _a, _b in spans:
        i = s.find(t, cur)
        if i < 0:
            i = s.lower().find(t.lower(), cur)
        if i < 0:
            raise RuntimeError(f"alignment does not contain {t!r}")
        j = i + len(t) - 1
        while j > i and not chars[j].strip(): j -= 1
        out.append((i, st_[i], en_[j])); cur = j + 1
    return out, s, st_, en_


def make(name, chunks, outsuf=""):
    c = config(); st = style_of(c)
    text, spans = build_text(chunks, st)
    mp3, al = synth(text, c, st)
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(pcm, np.float32).copy()
    n = 240; r = np.linspace(0, 1, n); a[:n] *= r; a[-n:] *= r[::-1]  # click-free edges
    full = np.concatenate([np.zeros(int(LEAD * SR), np.float32), a, np.zeros(int(TAIL * SR), np.float32)])
    dur = round(len(full) / SR, 3)

    loc, s, st_, en_ = _locate(spans, al)
    caps = []
    for (t, _a, _b), (ci, cs, ce) in zip(spans, loc):
        caps.append({"text": t.rstrip(".,").upper(), "start": round(LEAD + cs, 3), "end": round(LEAD + ce, 3)})
    for k in range(1, len(caps)):  # never overlap, never go backwards
        caps[k]["start"] = max(caps[k]["start"], caps[k - 1]["start"] + 0.04)
        caps[k - 1]["end"] = min(caps[k - 1]["end"], caps[k]["start"])
    swears = []
    for (t, _a, _b), (ci, _cs, _ce) in zip(spans, loc):
        for m in re.finditer(r"(?i)fucking", t):
            i, j = ci + m.start(), ci + m.end() - 1
            swears.append([round(LEAD + st_[i] - 0.02, 3), round(LEAD + en_[j] + 0.03, 3)])

    sf.write(D + f"{name}_voice{outsuf}.wav", full, SR)
    json.dump({"duration": dur, "captions": caps, "swears": swears,
               "provider": f"elevenlabs:{c['voice_id']}:{c['selected']}"},
              open(D + f"{name}{outsuf}.json", "w"), indent=1)
    print(name, dur, "(ElevenLabs", c["selected"] + ")")
    return dur


if __name__ == "__main__":
    if "--quota" in sys.argv:
        left, s = quota()
        print(f"{left} characters left ({s.get('tier')}, resets {s.get('next_character_count_reset_unix')})")
