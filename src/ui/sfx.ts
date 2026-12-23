/**
 * Effets sonores et musiques, joués avec les instruments d'instrumentos.ts : aucun fichier, aucune licence.
 * Le son ne démarre qu'après une première interaction (règle des navigateurs) et se coupe dans les options.
 */
import { loadPrefs } from '../prefs';
import { CANCIONES } from './canciones';
import { audio, bombo, caja, consola, flauta, guitarra, marimba, master, rasgueo } from './instrumentos';

/** Une note de synthèse : fréquence (Hz), instant (s), durée (s), et glissement éventuel vers une autre fréquence. */
function tone(a: AudioContext, freq: number, t: number, dur: number, wave: OscillatorType = 'square', vol = 1, slideTo?: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = wave;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Bruit blanc filtré. Avec `a2`, le filtre glisse et le son enfle puis retombe : le souffle d'un objet lancé. */
function noise(a: AudioContext, t: number, dur: number, vol = 0.6, freq = 1200, a2?: number) {
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (a2 ? Math.sin((Math.PI * i) / len) : 1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = a2 ? 'bandpass' : 'lowpass';
  f.frequency.setValueAtTime(freq, t);
  if (a2) f.frequency.exponentialRampToValueAtTime(a2, t + dur);
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master!);
  src.start(t);
}

export type Sfx =
  | 'ok' | 'crit' | 'ko' | 'casi' | 'lanza' | 'hit' | 'hitcrit' | 'embiste' | 'hurt' | 'coin' | 'step' | 'victory' | 'defeat' | 'unlock' | 'phase'
  | 'heal' | 'shield' | 'fight' | 'jefe' | 'cae' | 'alma' | 'veneno' | 'esquiva';

/** Joue un effet, `en` secondes plus tard (pour tomber sur l'image du choc). */
export function play(s: Sfx, en = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + en;
  const lames = (paso: number, vol: number, ...midi: number[]) => midi.forEach((m, i) => marimba(m, t + i * paso, vol));
  switch (s) {
    case 'step': return lames(0.06, 0.64, 76, 81);
    case 'ok': return lames(0.07, 0.96, 84, 88, 91);
    case 'crit': return lames(0.055, 0.96, 79, 84, 88, 91, 96), rasgueo([48, 55, 60, 64, 67], t, 0.8);
    case 'ko': return lames(0.13, 0.8, 64, 58), guitarra(46, t + 0.13, 0.8, 0.7);
    case 'casi': return lames(0.11, 0.8, 79, 77);
    case 'lanza': return noise(a, t, 0.3, 0.7, 500, 2600);
    case 'esquiva': return noise(a, t, 0.35, 0.6, 3200, 700);
    case 'embiste': return noise(a, t, 0.28, 0.8, 300, 1300);
    case 'hit': {
      const k = 0.9 + Math.random() * 0.2; // jamais deux fois tout à fait le même coup
      return noise(a, t, 0.12, 0.8, 2200 * k), bombo(t, 1.44, 190 * k);
    }
    case 'hitcrit': return noise(a, t, 0.3, 1, 3200), bombo(t, 1.6, 230), bombo(t + 0.09, 1.12, 150), caja(t, 0.96);
    case 'hurt': return noise(a, t, 0.22, 0.9, 700), bombo(t, 1.6, 110), tone(a, 140, t, 0.2, 'square', 0.35, 60);
    case 'coin': return tone(a, 988, t, 0.06, 'square', 0.35), tone(a, 1319, t + 0.06, 0.14, 'square', 0.35);
    case 'heal': return lames(0.08, 0.8, 72, 76, 81, 84);
    case 'shield': return tone(a, 1240, t, 0.35, 'triangle', 0.5), tone(a, 1873, t, 0.25, 'triangle', 0.3), noise(a, t, 0.05, 0.4, 5000);
    case 'veneno': return [0, 0.12, 0.2].forEach((d, i) => tone(a, 180 + i * 60, t + d, 0.09, 'sine', 0.6, 420 + i * 90));
    case 'phase': return tone(a, 110, t, 0.7, 'sawtooth', 0.4, 55), [0, 0.12, 0.22, 0.3, 0.36].forEach(d => bombo(t + d, 1.28, 90)), rasgueo([40, 46, 52, 55, 61], t + 0.42, 1.12, 0.6);
    case 'fight': return [0, 0.14, 0.24].forEach((d, i) => rasgueo([45, 52, 57, 60, 64], t + d, 0.56 + i * 0.12, 0.45)), bombo(t + 0.24, 1.12);
    case 'jefe': return [0, 0.35, 0.7].forEach(d => bombo(t + d, 1.6, 80)), [[45, 0], [44, 0.35], [45, 0.7]].forEach(([m, d]) => consola(m, t + d, d === 0.7 ? 0.8 : 0.25, 0.7));
    case 'cae':
      tone(a, 520, t, 0.35, 'triangle', 0.4, 90);
      noise(a, t + 0.3, 0.35, 0.5, 900, 3500);
      rasgueo([48, 55, 60, 64, 67], t + 0.35, 0.64, 0.6);
      return [72, 76, 79, 84].forEach((m, i) => marimba(m, t + 0.35 + i * 0.09, 0.96));
    case 'alma': return flauta(84, t, 0.25, 0.56), flauta(91, t + 0.22, 0.7, 0.56);
    case 'unlock': return lames(0.06, 0.8, 84, 88, 91, 96);
    case 'victory':
      rasgueo([48, 52, 55, 60, 64], t, 0.8);
      rasgueo([48, 55, 60, 64, 67], t + 0.78, 0.96);
      return [[72, 0.12], [76, 0.12], [79, 0.12], [84, 0.3], [79, 0.12], [84, 0.6]].reduce((d, [m, l]) => {
        consola(m, t + d, l, 0.56);
        marimba(m, t + d, 0.64);
        return d + l;
      }, 0);
    case 'defeat':
      return [[67, 0.3], [63, 0.3], [60, 0.9]].reduce((d, [m, l]) => {
        flauta(m, t + d, l, 0.56);
        guitarra(m - 12, t + d, 0.64, 1);
        return d + l;
      }, 0);
  }
}

// Safari n'accepte de lancer le son que pendant un geste : le premier clic ou la première touche réveille la musique
for (const g of ['pointerup', 'keydown']) document.addEventListener(g, () => audio());

let reloj: ReturnType<typeof setInterval> | undefined;
/** Mesure où chaque morceau s'est arrêté : au combat suivant, il reprend là au lieu de recommencer. */
const parada: Record<string, number> = {};

/** Lance un morceau de canciones.ts ; null l'arrête. Les options sont relues en continu : couper ou remettre agit aussitôt. */
export function musica(id: string | null) {
  clearInterval(reloj);
  if (!id) return;
  const song = CANCIONES[id] ?? CANCIONES.mercado;
  let i = (parada[id] ?? 0) * song.pulsos, t = 0;
  // on programme les notes un peu à l'avance : le rythme reste régulier même si la page est occupée
  reloj = setInterval(() => {
    if (document.hidden || navigator.userActivation?.hasBeenActive === false || !loadPrefs().music) return;
    const a = audio();
    // tant que le navigateur n'a pas autorisé le son, on n'empile pas de notes
    if (a?.state !== 'running') return;
    if (t < a.currentTime) t = a.currentTime + 0.05;
    while (t < a.currentTime + 0.3) {
      const n = Math.floor(i / song.pulsos) % song.compases.length;
      parada[id] = n;
      song.toca(song.compases[n], i % song.pulsos, t, n);
      i++;
      t += song.paso;
    }
  }, 60);
}
