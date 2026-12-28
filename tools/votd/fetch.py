# Saves the text of every verse of the day (Berean Standard and World English) into the app,
# so the verse of the day shows even when the Bible website is slow or busy.
import json, re, time, urllib.request
s = open('www/index.html', encoding='utf8').read()
refs = re.findall(r'"([1-3]?[A-Z]{2,3} \d+:\d+)"', s[s.index('const VOTD='):s.index(']', s.index('const VOTD='))])
x = open('www/christmasdays.js', encoding='utf8').read()
refs += re.findall(r'"([1-3]?[A-Z]{2,3} \d+:\d+)"', x)
refs = sorted(set(refs))
out = {}
for tr in ('bsb', 'web'):
    chapters = sorted({(r.split()[0], r.split()[1].split(':')[0]) for r in refs})
    for b, c in chapters:
        for attempt in range(5):
            try:
                req = urllib.request.Request(f'https://bible-api.com/data/{tr}/{b}/{c}', headers={'User-Agent': 'SurfersBible/1.0'})
                j = json.load(urllib.request.urlopen(req, timeout=30)); break
            except Exception as e:
                print('retry', tr, b, c, e); time.sleep(8 * (attempt + 1))
        else:
            continue
        vs = {int(v['verse']): re.sub(r'\s+', ' ', v['text']).strip() for v in j.get('verses', [])}
        for r in refs:
            rb, rcv = r.split(); rc, rv = rcv.split(':')
            if rb == b and rc == c and int(rv) in vs: out[f'{tr}|{r}'] = vs[int(rv)]
        time.sleep(2.5)
print(len(refs), 'verses,', len(out), 'texts saved')
open('www/votd-text.js', 'w', encoding='utf8').write('/* text of every verse of the day, saved in the app (made by tools/votd/fetch.py) */\nwindow.VOTDTXT=' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
