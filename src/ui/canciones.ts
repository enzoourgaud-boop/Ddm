/**
 * Les musiques : des compositions originales. Combats (une par acte, une pour les chefs), menus et boutique.
 * Une mesure = un accord de guitare (du grave à l'aigu) et sa mélodie. Hauteurs en numéros MIDI (69 = la 440 Hz).
 */

import { bajo, bombo, caja, consola, flauta, guitarra, maracas, marimba, palmas, rasgueo } from './instrumentos';

/** Note de la mélodie : pas de départ dans la mesure, hauteur, durée en pas. */
export type Nota = [paso: number, midi: number, largo: number];
export interface Compas { acorde: number[]; melodia: Nota[] }
/** Un morceau : durée d'un pas (s), pas par mesure, mesures, et ce qui sonne au pas s de la mesure n. */
export interface Cancion { paso: number; pulsos: number; compases: Compas[]; toca: (c: Compas, s: number, t: number, n: number) => void }

const C = [48, 52, 55, 60, 64], F = [41, 48, 53, 57, 60], G = [43, 50, 55, 59, 62], G7 = [43, 47, 50, 55, 59, 65], Am = [45, 52, 57, 60, 64];
const Dm = [50, 57, 62, 65], Gm = [43, 50, 55, 58, 62], A7 = [45, 52, 55, 61, 64], Bb = [46, 53, 58, 62, 65];
const Em = [40, 47, 52, 55, 59, 64], D = [50, 57, 62, 66], Bm = [47, 54, 59, 62, 66], E7 = [40, 47, 50, 56, 59, 64];

const c = (acorde: number[], ...melodia: Nota[]): Compas => ({ acorde, melodia });
/** Joue les notes de la mélodie qui commencent à ce pas. */
const canta = (m: Compas, s: number, f: (midi: number, largo: number) => void) => m.melodia.forEach(([at, midi, l]) => at === s && f(midi, l));
/** Seconde voix : la note de l'accord juste en dessous. */
const abajo = (acorde: number[], midi: number) => Math.max(...acorde.flatMap(x => [x, x + 12, x + 24]).filter(x => x < midi - 2));

/** El Mercado : une fête. Mesure qui balance entre 6/8 et 3/4, marimba à deux voix puis guitare. */
const GOLPES = new Set([0, 3, 6, 8, 10]);
const mercado: Cancion = {
  paso: 0.155,
  pulsos: 12,
  compases: [
    c(C, [0, 76, 1], [1, 79, 1], [2, 76, 1], [3, 72, 3], [6, 76, 2], [8, 79, 2], [10, 84, 2]), c(F, [0, 81, 3], [3, 77, 3], [6, 81, 2], [8, 79, 2], [10, 77, 2]),
    c(G7, [0, 79, 1], [1, 81, 1], [2, 79, 1], [3, 77, 3], [6, 74, 2], [8, 71, 2], [10, 74, 2]), c(C, [0, 76, 6], [6, 72, 4]),
    c(C, [0, 76, 1], [1, 79, 1], [2, 76, 1], [3, 72, 3], [6, 76, 2], [8, 79, 2], [10, 84, 2]), c(F, [0, 81, 3], [3, 84, 3], [6, 81, 2], [8, 77, 2], [10, 81, 2]),
    c(G7, [0, 83, 1], [1, 81, 1], [2, 79, 1], [3, 77, 3], [6, 79, 2], [8, 77, 2], [10, 74, 2]), c(C, [0, 72, 8]),
    c(Am, [0, 76, 3], [3, 81, 3], [6, 84, 2], [8, 83, 2], [10, 81, 2]), c(F, [0, 77, 3], [3, 81, 3], [6, 84, 4], [10, 81, 2]),
    c(C, [0, 79, 3], [3, 76, 3], [6, 79, 2], [8, 76, 2], [10, 72, 2]), c(G7, [0, 74, 3], [3, 71, 3], [6, 67, 6]),
    c(Am, [0, 81, 1], [1, 83, 1], [2, 81, 1], [3, 76, 3], [6, 81, 2], [8, 83, 2], [10, 84, 2]), c(F, [0, 84, 3], [3, 81, 3], [6, 77, 2], [8, 79, 2], [10, 81, 2]),
    c(G7, [0, 83, 3], [3, 79, 3], [6, 74, 2], [8, 77, 2], [10, 71, 2]), c(C, [0, 72, 8]),
  ],
  toca: (m, s, t, n) => {
    const a = m.acorde;
    if (s === 0 || s === 6) bajo(a[0], t, 0.4, 0.4);
    if (s === 3 || s === 10) bajo(a[1], t, 0.3, 0.3);
    if (GOLPES.has(s)) rasgueo(a, t, s ? 0.12 : 0.17, 0.32);
    else maracas(t, 0.1);
    if (s === 0 || s === 6) bombo(t, 0.35, 110);
    if (s === 3 || s === 8 || s === 10) palmas(t, 0.22);
    canta(m, s, (midi, l) => {
      if (n >= 8) return guitarra(midi, t, 0.5, Math.max(0.5, l * 0.155), 'der');
      marimba(midi, t, 0.32);
      marimba(abajo(a, midi), t, 0.16);
    });
  },
};

/** El Panteón : la nuit, les bougies. Rythme de habanera en ré mineur ; flûte, puis marimba. */
const panteon: Cancion = {
  paso: 0.2,
  pulsos: 8,
  compases: [
    c(Dm, [0, 74, 3], [3, 77, 1], [4, 81, 4]), c(Gm, [0, 82, 3], [3, 81, 1], [4, 79, 4]), c(A7, [0, 76, 3], [3, 79, 1], [4, 73, 4]), c(Dm, [0, 74, 7]),
    c(Dm, [0, 81, 3], [3, 79, 1], [4, 77, 4]), c(Gm, [0, 79, 3], [3, 77, 1], [4, 74, 4]), c(A7, [0, 73, 2], [2, 76, 2], [4, 79, 4]), c(Dm, [0, 77, 3], [3, 76, 1], [4, 74, 3]),
    c(Bb, [0, 82, 3], [3, 81, 1], [4, 77, 4]), c(F, [0, 81, 3], [3, 79, 1], [4, 77, 4]), c(Gm, [0, 79, 3], [3, 77, 1], [4, 79, 2], [6, 82, 2]), c(A7, [0, 81, 7]),
    c(Bb, [0, 86, 3], [3, 84, 1], [4, 82, 4]), c(Gm, [0, 82, 3], [3, 81, 1], [4, 79, 4]), c(A7, [0, 76, 2], [2, 73, 2], [4, 69, 2], [6, 73, 2]), c(Dm, [0, 74, 8]),
  ],
  toca: (m, s, t, n) => {
    const a = m.acorde, grave = a[0] > 48 ? a[0] - 12 : a[0];
    if (s === 0 || s === 3 || s === 4 || s === 6) {
      bajo(grave + (s === 4 ? 7 : 0), t, 0.35, s ? 0.32 : 0.42);
      bombo(t, s ? 0.18 : 0.4, 100);
    }
    guitarra(a[[0, 2, 3, 1, 3, 2, 3, 1][s]] + 12, t, 0.15, 0.9);
    if (s === 2 || s === 6) caja(t, 0.12);
    if (s % 2) maracas(t, 0.09);
    canta(m, s, (midi, l) => {
      if (n < 8) return flauta(midi, t, l * 0.2, 0.24);
      marimba(midi, t, 0.32);
      marimba(abajo(a, midi), t, 0.16);
    });
  },
};

/** El Mictlán : des tambours de bois et de peau, une flûte sur cinq notes, l'écho d'un monde souterrain. */
const mictlan: Cancion = {
  paso: 0.15,
  pulsos: 12,
  compases: [
    c(Em, [0, 76, 4], [4, 79, 2], [6, 83, 6]), c(Em, [0, 83, 3], [3, 81, 3], [6, 79, 6]), c(Am, [0, 81, 4], [4, 79, 2], [6, 76, 6]), c(Em, [0, 76, 3], [3, 74, 3], [6, 71, 6]),
    c(D, [0, 74, 4], [4, 76, 2], [6, 81, 6]), c(G, [0, 79, 3], [3, 81, 3], [6, 83, 6]), c(Bm, [0, 83, 3], [3, 81, 3], [6, 78, 3], [9, 74, 3]), c(Em, [0, 76, 11]),
    c(Em, [0, 88, 6], [6, 86, 2], [8, 83, 4]), c(D, [0, 86, 6], [6, 83, 2], [8, 81, 4]), c(Am, [0, 81, 3], [3, 83, 3], [6, 81, 3], [9, 76, 3]), c(Em, [0, 79, 3], [3, 76, 3], [6, 71, 6]),
    c(Am, [0, 76, 3], [3, 81, 3], [6, 84, 6]), c(D, [0, 81, 3], [3, 78, 3], [6, 74, 6]), c(Bm, [0, 74, 3], [3, 78, 3], [6, 83, 3], [9, 78, 3]), c(Em, [0, 76, 12]),
  ],
  toca: (m, s, t, n) => {
    const a = m.acorde;
    if (s === 0) bajo(a[0] > 48 ? a[0] - 12 : a[0], t, 1.5, 0.42);
    if (s === 0 || s === 6 || s === 8) bombo(t, s ? 0.35 : 0.6, 95);
    if (s === 3 || s === 11) caja(t, 0.14);
    // deux lames graves qui se répondent, comme un tambour de bois à deux voix
    if ([2, 4, 5, 9, 10].includes(s)) marimba(a[s === 4 || s === 10 ? 2 : 1] + (n >= 8 ? 12 : 0), t, 0.2);
    if (s % 3 === 0) maracas(t, 0.1);
    canta(m, s, (midi, l) => flauta(midi, t, l * 0.15, 0.25));
  },
};

/** Les chefs : trompettes de console et guitare à toute allure, en la mineur. */
const jefe: Cancion = {
  paso: 0.105,
  pulsos: 16,
  compases: [
    c(Am, [0, 69, 2], [2, 72, 2], [4, 76, 4], [8, 76, 2], [10, 77, 2], [12, 76, 4]), c(Dm, [0, 77, 2], [2, 76, 2], [4, 74, 4], [8, 77, 2], [10, 81, 2], [12, 77, 4]),
    c(E7, [0, 76, 2], [2, 74, 2], [4, 71, 4], [8, 74, 2], [10, 71, 2], [12, 68, 4]), c(Am, [0, 69, 6], [8, 72, 2], [10, 74, 2], [12, 76, 4]),
    c(Am, [0, 81, 2], [2, 79, 2], [4, 76, 4], [8, 76, 2], [10, 79, 2], [12, 81, 4]), c(F, [0, 84, 2], [2, 81, 2], [4, 77, 4], [8, 81, 2], [10, 79, 2], [12, 77, 4]),
    c(E7, [0, 76, 2], [2, 80, 2], [4, 83, 4], [8, 83, 2], [10, 80, 2], [12, 76, 4]), c(Am, [0, 81, 8]),
    c(F, [0, 81, 6], [6, 77, 2], [8, 84, 4], [12, 81, 4]), c(G, [0, 83, 6], [6, 79, 2], [8, 86, 4], [12, 83, 4]),
    c(C, [0, 84, 6], [6, 79, 2], [8, 76, 4], [12, 79, 4]), c(Am, [0, 81, 4], [4, 76, 4], [8, 72, 4], [12, 76, 4]),
    c(F, [0, 77, 6], [6, 81, 2], [8, 84, 4], [12, 81, 4]), c(Dm, [0, 81, 6], [6, 77, 2], [8, 74, 4], [12, 77, 4]),
    c(E7, [0, 80, 4], [4, 83, 4], [8, 80, 2], [10, 76, 2], [12, 71, 4]), c(E7, [0, 76, 4], [4, 80, 4], [8, 83, 8]),
  ],
  toca: (m, s, t, n) => {
    const a = m.acorde, grave = a[0] > 48 ? a[0] - 12 : a[0];
    if (s % 4 === 0) bajo(grave + (s % 8 ? 7 : 0), t, 0.28, 0.42);
    if (s % 4 === 2) rasgueo(a, t, 0.16, 0.2);
    if (n >= 8 && s % 2) guitarra(a[1 + ((s >> 1) % 3)] + 12, t, 0.13, 0.3);
    if (s === 0 || s === 6 || s === 8) bombo(t, 0.6);
    if (s === 4 || s === 12) caja(t, 0.35);
    if (s % 2 === 0) maracas(t, 0.12);
    canta(m, s, (midi, l) => {
      consola(midi, t, l * 0.1, 0.16);
      if (n >= 8) consola(abajo(a, midi), t, l * 0.1, 0.08);
    });
  },
};

/** Les menus : une valse douce avant de partir ; guitare seule, puis flûte. */
const menu: Cancion = {
  paso: 0.17,
  pulsos: 12,
  compases: [
    c(C, [0, 76, 6], [6, 79, 4], [10, 76, 2]), c(Am, [0, 72, 6], [6, 76, 6]), c(F, [0, 77, 4], [4, 76, 4], [8, 72, 4]), c(G, [0, 74, 10]),
    c(C, [0, 76, 6], [6, 79, 6]), c(Em, [0, 83, 6], [6, 79, 6]), c(F, [0, 81, 4], [4, 79, 4], [8, 77, 4]), c(G7, [0, 79, 10]),
    c(Am, [0, 84, 6], [6, 81, 6]), c(Em, [0, 83, 4], [4, 79, 4], [8, 76, 4]), c(F, [0, 81, 6], [6, 77, 6]), c(C, [0, 79, 10]),
    c(Dm, [0, 77, 4], [4, 81, 4], [8, 77, 4]), c(G, [0, 74, 4], [4, 79, 4], [8, 83, 4]), c(G7, [0, 83, 4], [4, 79, 4], [8, 74, 4]), c(C, [0, 72, 12]),
  ],
  toca: (m, s, t, n) => {
    const a = m.acorde;
    if (s === 0) bajo(a[0], t, 1.3, 0.28);
    if (s % 2 === 0) guitarra(a[[0, 2, 3, 1, 3, 2][s / 2]] + (s ? 12 : 0), t, 0.17, 1.3);
    canta(m, s, (midi, l) => (n < 8 ? guitarra(midi, t, 0.4, 1.5, 'der') : flauta(midi, t, l * 0.17, 0.19)));
  },
};

/** La boutique : un cha-cha-cha tranquille au marimba, pour choisir sans se presser. */
const tienda: Cancion = {
  paso: 0.125,
  pulsos: 16,
  compases: [
    c(G, [0, 71, 2], [2, 74, 2], [4, 79, 4], [10, 78, 2], [12, 79, 2], [14, 83, 2]), c(C, [0, 84, 4], [4, 83, 2], [6, 79, 2], [8, 76, 6]),
    c(D, [0, 78, 2], [2, 81, 2], [4, 78, 4], [10, 76, 2], [12, 74, 2], [14, 72, 2]), c(G, [0, 71, 4], [4, 74, 2], [6, 79, 6]),
    c(G, [0, 71, 2], [2, 74, 2], [4, 79, 4], [10, 78, 2], [12, 79, 2], [14, 83, 2]), c(Em, [0, 83, 4], [4, 79, 2], [6, 76, 2], [8, 79, 6]),
    c(Am, [0, 81, 2], [2, 84, 2], [4, 81, 4], [8, 76, 2], [10, 79, 2], [12, 76, 4]), c(D, [0, 74, 4], [4, 78, 2], [6, 81, 6]),
    c(C, [0, 76, 3], [3, 79, 3], [6, 84, 6], [12, 83, 2], [14, 81, 2]), c(G, [0, 79, 3], [3, 74, 3], [6, 71, 6]),
    c(Am, [0, 72, 3], [3, 76, 3], [6, 81, 6], [12, 79, 2], [14, 78, 2]), c(D, [0, 74, 3], [3, 78, 3], [6, 81, 6]),
    c(C, [0, 84, 3], [3, 79, 3], [6, 76, 6], [12, 79, 2], [14, 81, 2]), c(Bm, [0, 83, 3], [3, 78, 3], [6, 74, 6]),
    c(D, [0, 78, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2], [8, 69, 4], [12, 66, 4]), c(G, [0, 67, 8]),
  ],
  toca: (m, s, t) => {
    const a = m.acorde, grave = a[0] > 48 ? a[0] - 12 : a[0];
    if (s === 0 || s === 6 || s === 12) bajo(grave + (s === 6 ? 7 : 0), t, 0.35, 0.36);
    if (s === 4 || s === 12) rasgueo(a, t, 0.12, 0.25);
    if (s % 4 === 0 || s === 14) maracas(t, 0.13);
    // le « cha-cha-cha » : trois petits coups de tambour en fin de mesure
    if (s >= 12 && s % 2 === 0) bombo(t, 0.22, s === 14 ? 260 : 330);
    if (s === 0) bombo(t, 0.3, 110);
    canta(m, s, midi => marimba(midi, t, 0.27));
  },
};

export const CANCIONES: Record<string, Cancion> = { mercado, panteon, mictlan, jefe, menu, tienda };
