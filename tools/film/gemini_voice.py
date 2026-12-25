# Records the narration for a film with Google's Gemini voice. Needs the GEMINI_API_KEY repository secret.
import json, os, sys, time, base64, wave, urllib.request, urllib.error
key = os.environ.get('GEMINI_API_KEY', '').strip()
if not key:
    print('No GEMINI_API_KEY secret yet: add it under Settings > Secrets and variables > Actions.'); sys.exit(0)
src, out = sys.argv[1], sys.argv[2]
voice = os.environ.get('FILM_VOICE', 'Algieba')
os.makedirs(out, exist_ok=True)
MODELS = ['gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts', 'gemini-3.1-flash-tts-preview', 'gemini-3.1-flash-tts']
STYLE = os.environ.get('FILM_STYLE') or ("Read this as the narrator of a reverent Christmas film: warm, natural and unhurried, like a gentle documentary narrator "
         "with a British feel, with soft pauses between sentences. Speak clearly and with quiet wonder; never rushed, never theatrical.")
def tts(text):
    body = json.dumps({'contents': [{'parts': [{'text': STYLE + '\n\n' + text}]}],
                       'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}).encode()
    last = None
    for rnd in range(6):
        for m in MODELS:
            req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent', data=body,
                                         headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
            try:
                r = json.load(urllib.request.urlopen(req, timeout=180))
                for p in r['candidates'][0]['content']['parts']:
                    if 'inlineData' in p: print('  model', m); return base64.b64decode(p['inlineData']['data'])
                last = 'no audio'
            except urllib.error.HTTPError as e:
                last = f'{m}: {e.code} {e.read()[:200]!r}'
            except Exception as e:
                last = f'{m}: {e}'
            print('  ', last)
        time.sleep(40)
    raise SystemExit('failed: ' + str(last))
import numpy as np
def speech_secs(pcm):
    a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    e = np.array([np.sqrt((a[j:j + 2400] ** 2).mean()) for j in range(0, max(0, len(a) - 2400), 2400)])
    idx = np.where(e > 0.01)[0]
    return (idx[-1] - idx[0]) / 10 if len(idx) else 0, a, idx
def ok(pcm, text):
    sp, a, idx = speech_secs(pcm)
    need = len(text.split()) / 2.7      # this narrator reads about 2 to 2.4 words a second
    print(f'   speech {sp:.1f}s for {len(text.split())} words (needs at least {need:.1f}s)')
    return sp >= need
def trim(pcm):
    sp, a, idx = speech_secs(pcm)
    if not len(idx): return pcm
    a = a[max(0, idx[0] * 2400 - 2400):(idx[-1] + 1) * 2400 + 7200]
    return (a * 32767).astype(np.int16).tobytes()
def record(s):
    text = '\n\n'.join(s['say'])
    for attempt in range(2):
        pcm = tts(text)
        if ok(pcm, text): return trim(pcm)
    print('   recording paragraph by paragraph instead')
    out = b''
    for para in s['say']:
        for attempt in range(3):
            pcm = tts(para)
            if ok(pcm, para): break
        out += trim(pcm) + b'\x00\x00' * int(24000 * 0.6)
    return out
for i, s in enumerate(json.load(open(src))):
    p = f'{out}/n{i:02d}.wav'
    text = '\n\n'.join(s['say'])
    if os.path.exists(p):
        w = wave.open(p); pcm = w.readframes(w.getnframes()); w.close()
        if ok(pcm, text): continue
        print('scene', i, 'is cut short, recording it again')
    print('scene', i, s['art'])
    pcm = record(s)
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close()
print('done')
