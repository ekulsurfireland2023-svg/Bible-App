"""Tests the app's voice engine (sherpa-onnx 1.13.2 + Kokoro) on a server: makes a compact int8
version of the voice model, then times both and measures how much memory each needs."""
import os, sys, time, resource, json, subprocess
import onnx
from onnxruntime.quantization import quantize_dynamic, QuantType

D = "kokoro-en-v0_19"
mode = sys.argv[1]
if mode == "quantize":
    src = onnx.load(f"{D}/model.onnx")
    meta = {p.key: p.value for p in src.metadata_props}
    quantize_dynamic(f"{D}/model.onnx", f"{D}/model.int8.onnx", weight_type=QuantType.QUInt8)
    q = onnx.load(f"{D}/model.int8.onnx")
    have = {p.key for p in q.metadata_props}
    for k, v in meta.items():
        if k not in have:
            p = q.metadata_props.add(); p.key = k; p.value = v
    onnx.save(q, f"{D}/model.int8.onnx")
    print("metadata:", meta)
    print("int8 size MB:", os.path.getsize(f"{D}/model.int8.onnx") / 1e6)
    sys.exit(0)

import sherpa_onnx, soundfile as sf
name = mode  # model.onnx or model.int8.onnx
t0 = time.time()
cfg = sherpa_onnx.OfflineTtsConfig(
    model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{D}/{name}", voices=f"{D}/voices.bin", tokens=f"{D}/tokens.txt", data_dir=f"{D}/espeak-ng-data"),
        num_threads=4, provider="cpu"),
    max_num_sentences=1)
tts = sherpa_onnx.OfflineTts(cfg)
load = time.time() - t0
text = "The prophet Zephaniah spoke to the nation of Judah at a time when they had turned away from God. The Lord your God is in your midst, a mighty one who will save. He will rejoice over you with joy; he will quiet you with his love."
t1 = time.time(); a = tts.generate(text, sid=9, speed=1.0); gen = time.time() - t1
dur = len(a.samples) / a.sample_rate
sf.write(f"out-{name}.wav", a.samples, a.sample_rate)
rss = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024
print(json.dumps({"model": name, "load_s": round(load, 2), "gen_s": round(gen, 2), "audio_s": round(dur, 2), "rtf": round(gen / dur, 3), "peak_mem_MB": round(rss)}))
