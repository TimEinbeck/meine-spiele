# Packt Aufnahmen zu stimme.json + stimme.bin: python3 stimme/packen.py ORDNER
# ORDNER enthält liste.json (Satz -> Aussprache) und je Aussprache eine WAV-Datei <md5 der Aussprache>.wav
import hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
src, here = sys.argv[1], os.path.dirname(os.path.abspath(__file__))
texts = json.load(open(os.path.join(src, 'liste.json')))
# Stille an den Rändern weg, überall gleich laut, mono, 24 kHz
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
AF = f'{TRIM},areverse,{TRIM.replace("0.03", "0.08")},areverse,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=24000'
def enc(s):
    f = os.path.join(src, hashlib.md5(s.encode()).hexdigest() + '.wav')
    return s, subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', AF, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], check=True, capture_output=True).stdout
with ThreadPoolExecutor() as ex: clips = dict(ex.map(enc, sorted(set(texts.values()))))
pos, blob = {}, bytearray()
for s, b in clips.items(): pos[s] = [len(blob), len(b)]; blob += b
open(os.path.join(here, 'stimme.bin'), 'wb').write(blob)
json.dump({t: pos[s] for t, s in texts.items()}, open(os.path.join(here, 'stimme.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(texts), 'Sätze,', len(clips), 'Aufnahmen,', round(len(blob) / 1e6, 1), 'MB')
