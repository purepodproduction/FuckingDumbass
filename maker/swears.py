"""Exact sample spans of every spoken "fucking" in Kokoro output (for the bleeped YouTube copy).

swear_spans(k, text, voice, speed, lang) -> list of (start, end) sample indices in the audio that
k.create(text, ...) returns. Uses a copy of the model with the per-phoneme duration tensor exposed
(tts/<model>_dur.onnx, built once from the normal model).
"""
import os, re
import numpy as np, onnxruntime as ort
from kokoro_onnx.trim import trim as trim_audio
from kokoro_onnx.sliding import token_edges

D = os.path.dirname(os.path.abspath(__file__)) + "/"
_sess = None

def _session(model):
    global _sess
    if _sess is None:
        dur = D + "tts/" + model.replace(".onnx", "_dur.onnx")
        if not os.path.exists(dur):
            import onnx
            m = onnx.load(D + "tts/" + model)
            m.graph.output.append(onnx.helper.make_tensor_value_info("/encoder/Clip_output_0", onnx.TensorProto.FLOAT, None))
            onnx.save(m, dur)
        _sess = ort.InferenceSession(dur)
    return _sess

def _plain(p):  # phonemes without stress/length marks, plus index map back into p
    keep = [i for i, ch in enumerate(p) if ch not in "ˈˌː"]
    return "".join(p[i] for i in keep), keep

def swear_spans(k, text, voice, speed, lang, model="kokoro_fp32.onnx", word="fucking"):
    if not re.search(r"(?i)\bfuck", text): return []
    ph = " ".join(k.tokenizer.phonemize(text, lang).split())
    known = k.tokenizer.known(ph)
    tokens = k.tokenizer.tokenize(ph)
    assert len(known) == len(tokens)
    style = k._style_for(voice, len(tokens))
    sess = _session(model)
    names = [o.name for o in sess.get_outputs()]
    inp = {sess.get_inputs()[0].name: np.array([[0, *tokens, 0]], dtype=np.int64),
           "style": np.asarray(style, np.float32), "speed": np.array([speed], np.float32)}
    out = dict(zip(names, sess.run(None, inp)))
    audio = np.asarray(out[names[0]]).ravel()
    dur = np.asarray(out["/encoder/Clip_output_0"]).ravel()
    edges = token_edges(dur, len(audio))[1:]          # edges[i] = start of phoneme i
    _, (head, _) = trim_audio(audio)
    edges = edges - head
    wp, _ = _plain(" ".join(k.tokenizer.phonemize(word, lang).split()))
    sp, idx = _plain(known)
    spans = []
    for m in re.finditer(re.escape(wp.strip(" .,")), sp):
        a, b = idx[m.start()], idx[m.end() - 1]
        spans.append((int(edges[a]), int(edges[b + 1])))
    if not spans: print(f"warning: no '{word}' phonemes found in {text!r}")
    return spans
