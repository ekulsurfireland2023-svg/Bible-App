# Writes out what the narrator says, with times, using Whisper on the runner.
import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else 'medium.en', device='cpu', compute_type='int8')
import soundfile as sf
audio, sr = sf.read(sys.argv[1], dtype='float32'); assert sr == 16000
segs, info = m.transcribe(audio, beam_size=5, word_timestamps=True, vad_filter=False, condition_on_previous_text=False, no_speech_threshold=0.9, log_prob_threshold=-2.0, compression_ratio_threshold=2.8,
                          initial_prompt="John's vision of heaven in the book of Revelation: the throne, the Lamb, the twenty-four elders, the seven seals, the New Jerusalem, Patmos.")
out = []
for s in segs:
    out.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(),
                'words': [[round(w.start, 2), round(w.end, 2), w.word] for w in (s.words or [])]})
    print(f'{s.start:7.1f} {s.text.strip()}', flush=True)
json.dump(out, open(sys.argv[2], 'w'), indent=1)
