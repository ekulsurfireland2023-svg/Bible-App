# Writes out what the narrator says, with times, using Whisper on the runner.
import json, sys
from faster_whisper import WhisperModel
m = WhisperModel('medium.en', device='cpu', compute_type='int8')
segs, info = m.transcribe(sys.argv[1], beam_size=5, word_timestamps=True, vad_filter=True,
                          initial_prompt="John's vision of heaven in the book of Revelation: the throne, the Lamb, the twenty-four elders, the seven seals, the New Jerusalem, Patmos.")
out = []
for s in segs:
    out.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(),
                'words': [[round(w.start, 2), round(w.end, 2), w.word] for w in (s.words or [])]})
    print(f'{s.start:7.1f} {s.text.strip()}', flush=True)
json.dump(out, open(sys.argv[2], 'w'), indent=1)
