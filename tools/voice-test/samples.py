"""Makes sample recordings of the Kokoro 1.0 voices with the app's engine (sherpa-onnx 1.13.2)."""
import sys, time, json, onnx
import sherpa_onnx, soundfile as sf
D = "kokoro-multi-lang-v1_0"
meta = {p.key: p.value for p in onnx.load(f"{D}/model.onnx", load_external_data=False).metadata_props}
print({k: v for k, v in meta.items() if k not in ("speaker2id",)})
ids = dict(x.split("->") for x in meta["speaker2id"].split(","))
text = ("The Lord is my shepherd; I shall not want. He makes me lie down in green pastures. He leads me beside still waters. "
        "He restores my soul. Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me.")
for lex, names in [("lexicon-gb-en.txt", ["bm_george", "bm_fable", "bm_lewis", "bm_daniel", "bf_emma", "bf_isabella", "bf_alice", "bf_lily"]),
                   ("lexicon-us-en.txt", ["af_heart", "af_bella", "am_michael", "am_fenrir", "am_puck", "af_nicole"])]:
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{D}/model.onnx", voices=f"{D}/voices.bin", tokens=f"{D}/tokens.txt",
            data_dir=f"{D}/espeak-ng-data", dict_dir=f"{D}/dict", lexicon=f"{D}/{lex}"), num_threads=4), max_num_sentences=1)
    tts = sherpa_onnx.OfflineTts(cfg)
    for n in names:
        t = time.time(); a = tts.generate(text, sid=int(ids[n]), speed=1.0); g = time.time() - t
        sf.write(f"v1-{n}.wav", a.samples, a.sample_rate)
        print(json.dumps({"voice": n, "sid": int(ids[n]), "lexicon": lex, "rtf": round(g / (len(a.samples) / a.sample_rate), 3)}))

# speed check: the same sentence at different speeds should get shorter as speed goes up
cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{D}/model.onnx", voices=f"{D}/voices.bin", tokens=f"{D}/tokens.txt",
        data_dir=f"{D}/espeak-ng-data", dict_dir=f"{D}/dict", lexicon=f"{D}/lexicon-gb-en.txt"), num_threads=4), max_num_sentences=1)
tts = sherpa_onnx.OfflineTts(cfg)
for sp in (0.5, 0.6, 0.8, 1.0, 1.3):
    a = tts.generate("The word gospel means good news. Not good advice or good rules, but news.", sid=26, speed=sp)
    print(json.dumps({"speed": sp, "seconds": round(len(a.samples) / a.sample_rate, 2)}))
