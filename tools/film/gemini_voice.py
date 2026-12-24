# Records the narration for a film with Google's Gemini voice. Needs the GEMINI_API_KEY repository secret.
import json, os, sys, time, base64, wave, urllib.request, urllib.error
key = os.environ.get('GEMINI_API_KEY', '').strip()
if not key:
    print('No GEMINI_API_KEY secret yet: add it under Settings > Secrets and variables > Actions.'); sys.exit(0)
src, out = sys.argv[1], sys.argv[2]
voice = os.environ.get('FILM_VOICE', 'Algieba')
os.makedirs(out, exist_ok=True)
MODELS = ['gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts', 'gemini-3.1-flash-tts-preview', 'gemini-3.1-flash-tts']
STYLE = ("Read this as the narrator of a reverent Christmas film: warm, natural and unhurried, like a gentle documentary narrator "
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
for i, s in enumerate(json.load(open(src))):
    p = f'{out}/n{i:02d}.wav'
    if os.path.exists(p): continue
    text = '\n\n'.join(s['say']); print('scene', i, s['art'])
    pcm = tts(text)
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close()
print('done')
