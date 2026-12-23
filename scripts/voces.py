"""Enregistre les phrases des questions d'écoute : public/voces/<phrase>.mp3.

    pip install "sherpa-onnx<2" numpy        (la version 2 ne sait plus prononcer un texte)
    python3 scripts/voces.py <dossier vits-piper-es_MX-claude-high> <dossier sherpa-onnx-whisper-small>

Plusieurs prises par phrase : on garde celle que la reconnaissance vocale (Whisper) comprend le mieux.
Seules les phrases qui n'ont pas encore de fichier sont enregistrées ; efface un fichier pour le refaire.
Les deux dossiers : github.com/k2-fsa/sherpa-onnx, versions « tts-models » et « asr-models ».
"""
import json, re, subprocess, sys, unicodedata
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import sherpa_onnx as so

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'public' / 'voces'
TOMAS = 12


def nombre(texto):
    """Même règle que `archivo` dans src/ui/speech.ts."""
    t = unicodedata.normalize('NFD', texto.lower())
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'[\u0300-\u036f]', '', t)).strip('-')


def main(voz, oido):
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=4, vits=so.OfflineTtsVitsModelConfig(
        model=str(next(Path(voz).glob('*.onnx'))), tokens=f'{voz}/tokens.txt', data_dir=f'{voz}/espeak-ng-data'))))
    asr = so.OfflineRecognizer.from_whisper(f'{oido}/small-encoder.int8.onnx', f'{oido}/small-decoder.int8.onnx',
                                            f'{oido}/small-tokens.txt', language='es', num_threads=4)

    def toma(texto):
        a = tts.generate(texto if texto[-1] in '.?!' else texto + '.', sid=0, speed=0.9)
        x, sr = np.array(a.samples, 'f'), a.sample_rate
        fuerte = np.flatnonzero(np.abs(x) > 0.01)
        x = x[max(0, fuerte[0] - sr // 25):fuerte[-1] + sr // 25]
        x = x * 0.12 / np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2))  # même volume partout
        return np.concatenate([np.zeros(sr // 10, 'f'), np.clip(x, -0.89, 0.89), np.zeros(sr // 5, 'f')]), sr

    def oir(x, sr):
        s = asr.create_stream()
        s.accept_waveform(sr, np.concatenate([np.zeros(sr // 2, 'f'), x, np.zeros(sr // 2, 'f')]))
        asr.decode_stream(s)
        return s.result.text.strip()

    SALIDA.mkdir(parents=True, exist_ok=True)
    for f in sorted((RAIZ / 'content' / 'sequences').glob('*/questions/*.json')):
        for q in json.loads(f.read_text('utf8')):
            texto = q.get('say') or q['answer'] if q['type'] == 'ecoute' else ''
            mp3 = SALIDA / f'{nombre(texto)}.mp3'
            if not texto or mp3.exists():
                continue
            meta = nombre(texto).replace('-', '')
            mejor = (-1,)
            for _ in range(TOMAS):
                t = toma(texto)
                oido_ = oir(*t)
                nota = SequenceMatcher(None, meta, nombre(oido_).replace('-', '')).ratio()
                mejor = max(mejor, (nota, oido_, *t), key=lambda m: m[0])
                if nota == 1:
                    break
            nota, oido_, x, sr = mejor
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-',
                            '-b:a', '48k', '-map_metadata', '-1', str(mp3)], input=x.astype('<f4').tobytes(), check=True)
            print(f'{nota:.0%}  {texto}  →  entendu : {oido_}  ({len(x) / sr:.1f} s)', flush=True)


if __name__ == '__main__':
    main(*sys.argv[1:3])
