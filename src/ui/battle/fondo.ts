/** Décors de combat en pixel art, un par acte, dessinés une fois dans un petit canvas puis agrandis sans lissage. */

export const FONDO_W = 200;
export const FONDO_H = 100;
/** Ligne du sol. */
const SOL = 62;

export function drawFondo(canvas: HTMLCanvasElement, acto: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const r = (col: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  const disco = (col: string, cx: number, cy: number, ray: number) => {
    for (let y = -ray; y <= ray; y++) {
      const l = Math.round(Math.sqrt(ray * ray - y * y));
      r(col, cx - l, cy + y, l * 2, 1);
    }
  };
  const vela = (x: number, y: number) => {
    r('#ff9f1c55', x - 2, y - 5, 5, 6);
    r('#fff1dc', x, y, 1, 3);
    r('#ffd23f', x, y - 2, 1, 2);
  };
  ctx.clearRect(0, 0, FONDO_W, FONDO_H);

  if (acto === 'panteon') {
    disco('#2b4a5c', 118, 16, 11);
    disco('#e9e2c4', 118, 16, 9);
    disco('#cfc6a4', 115, 14, 2);
    disco('#cfc6a4', 121, 19, 1);
    // colline, puis tombes et croix éclairées par les bougies
    for (let x = 0; x < FONDO_W; x++) r('#142a38', x, 47 + Math.round(4 * Math.sin(x / 21)), 1, 20);
    for (const [x, h] of [[6, 14], [30, 11], [52, 16], [78, 12], [98, 15], [122, 11], [186, 14]]) {
      r('#0c1722', x - 1, SOL - h - 1, 12, h + 1);
      r('#35586a', x, SOL - h, 10, h);
      r('#4d7788', x, SOL - h, 10, 1);
      r('#23404f', x + 8, SOL - h, 2, h);
      if (h > 13) {
        r('#0c1722', x + 3, SOL - h - 10, 4, 10);
        r('#0c1722', x, SOL - h - 8, 10, 4);
        r('#4d7788', x + 4, SOL - h - 9, 2, 9);
        r('#4d7788', x + 1, SOL - h - 7, 8, 2);
      } else r('#23404f', x + 3, SOL - h + 3, 4, 1);
      vela(x + 13, SOL - 3);
      r('#ff9f1c', x + 1, SOL - 1, 7, 1);
    }
  } else if (acto === 'mictlan') {
    disco('#3a1f63', 104, 24, 20);
    disco('#4c2a80', 104, 24, 14);
    // pyramide à degrés et son escalier
    for (let i = 0; i < 6; i++) {
      r('#180b2c', 72 + i * 6, SOL - 7 - i * 7, 64 - i * 12, 7);
      r('#6a45a8', 72 + i * 6, SOL - 7 - i * 7, 64 - i * 12, 1);
    }
    for (let y = SOL - 42; y < SOL; y += 2) r('#8a63cc', 101, y, 6, 1);
    r('#22d1c6', 102, SOL - 40, 4, 4);
    for (const [x, h] of [[4, 20], [18, 30], [38, 16], [56, 9], [146, 10], [160, 22], [178, 32], [192, 18]]) {
      r('#1c0e33', x, SOL - h, 9, h);
      r('#1c0e33', x + 2, SOL - h - 4, 4, 4);
      r('#43286f', x, SOL - h + 2, 1, h);
    }
    // rivière de pétales
    for (let i = 0; i < 90; i++) r(i % 3 ? '#ff9f1c' : '#ffd23f', (i * 37) % FONDO_W, SOL + 1 + ((i * 7) % 5), 2, 1);
  } else {
    // le marché : maisons, étals à rayures et lampions
    [['#3b2150', 0, 26], ['#472a58', 26, 32], ['#3b2150', 60, 22], ['#472a58', 84, 30], ['#3b2150', 116, 25], ['#472a58', 146, 33], ['#3b2150', 176, 24]].forEach(([col, x, h], i) => {
      r(col as string, x as number, SOL - (h as number), 32, h as number);
      r('#2a1640', x as number, SOL - (h as number), 32, 1);
      for (let k = 0; k < 2; k++) r((i + k) % 3 ? '#ffd23f' : '#5c3a6b', (x as number) + 6 + k * 13, SOL - (h as number) + 5, 4, 5);
    });
    for (const [x, col] of [[4, '#ff3d8b'], [44, '#22d1c6'], [84, '#ff9f1c'], [124, '#ff3d8b'], [164, '#22d1c6']] as const) {
      r('#1a0f2b', x, SOL - 13, 32, 13);
      r('#7a4630', x, SOL - 5, 32, 5);
      r('#a3603c', x, SOL - 5, 32, 1);
      for (let k = 0; k < 8; k++) {
        r(k % 2 ? '#fff1dc' : col, x + k * 4, SOL - 17, 4, 5);
        r(k % 2 ? '#fff1dc' : col, x + k * 4 + 1, SOL - 12, 2, 1);
      }
      for (let k = 0; k < 7; k++) disco(['#ffd23f', '#ff9f1c', '#ff3d8b'][k % 3], x + 4 + k * 4, SOL - 7, 1);
    }
  }
}
