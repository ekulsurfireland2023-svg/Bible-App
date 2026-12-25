# Writes out what the narrator says, with times, using Whisper on the runner.
import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('medium.en', device='cpu', compute_type='int8')
audio = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, info = m.transcribe(audio, beam_size=5, word_timestamps=True, vad_filter=True,
                          initial_prompt="John's vision of heaven in the book of Revelation: the throne, the Lamb, the twenty-four elders, the seven seals, the New Jerusalem, Patmos.")
out = []
for s in segs:
    out.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(),
                'words': [[round(w.start, 2), round(w.end, 2), w.word] for w in (s.words or [])]})
    print(f'{s.start:7.1f} {s.text.strip()}', flush=True)
json.dump(out, open(sys.argv[2], 'w'), indent=1)
