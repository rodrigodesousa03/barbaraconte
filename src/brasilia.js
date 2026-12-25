import { tela } from './texturas.js';
// Vista da janela do contato: Brasília ao entardecer, com a Catedral à esquerda e o Congresso à direita. 2048 px = 3,6 m; o horizonte fica 0,4 m acima da base.
export const brasilia = () => tela(2048, 1934, (g, w, h) => {
  let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647, H = h - 228;
  const ceu = g.createLinearGradient(0, 0, 0, H); [[0, '#0a1230'], [.4, '#1c2c62'], [.66, '#4a4482'], [.82, '#a3527a'], [.92, '#e8794f'], [1, '#ffc37a']].forEach(([p, c]) => ceu.addColorStop(p, c)); g.fillStyle = ceu; g.fillRect(0, 0, w, H);
  for (let i = 0; i < 230; i++) { const y = r() ** 1.5 * H * .72; g.fillStyle = `rgba(255,244,220,${(.25 + r() * .7) * (1 - y / H)})`; g.beginPath(); g.arc(r() * w, y, .8 + r() * 1.7, 0, 7); g.fill(); }
  { const x = 1500, y = 690, b = g.createRadialGradient(x, y, 20, x, y, 190); b.addColorStop(0, 'rgba(255,240,205,.4)'); b.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = b; g.fillRect(x - 200, y - 200, 400, 400); g.fillStyle = '#fff1d0'; g.beginPath(); g.arc(x, y, 44, .9, 4.6); g.quadraticCurveTo(x - 6, y + 4, x + 44 * Math.cos(.9), y + 44 * Math.sin(.9)); g.fill(); }
  for (let i = 0; i < 26; i++) { const y = H * (.7 + r() * .27), x = r() * w, l = 120 + r() * 420; const n = g.createLinearGradient(x - l, 0, x + l, 0), c = y > H * .86 ? '255,205,150' : '214,130,150'; n.addColorStop(0, `rgba(${c},0)`); n.addColorStop(.5, `rgba(${c},${.12 + r() * .22})`); n.addColorStop(1, `rgba(${c},0)`); g.fillStyle = n; g.beginPath(); g.ellipse(x, y, l, 3 + r() * 10, 0, 0, 7); g.fill(); }
  // cidade ao longe
  g.fillStyle = '#3a2748'; for (let x = 0; x < w; x += 16 + r() * 34) { const a = 14 + r() * 34, l = 14 + r() * 26; g.fillRect(x, H - a, l, a); } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,214,130,${.35 + r() * .6})`; g.fillRect(r() * w, H - 3 - r() * 34, 2.4, 2.4); }
  // chão e espelho d'água
  const agua = g.createLinearGradient(0, H, 0, h); agua.addColorStop(0, '#7d4658'); agua.addColorStop(.18, '#2b2348'); agua.addColorStop(1, '#0c0f22'); g.fillStyle = agua; g.fillRect(0, H, w, h - H);
  const luz = (x, y, a, b, c = '255,226,170') => { const l = g.createRadialGradient(x, y, 0, x, y, a); l.addColorStop(0, `rgba(${c},${b})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - a, y - a, a * 2, a * 2); };
  const cena = () => {
    // Congresso: duas torres, cúpula do Senado e cúpula invertida da Câmara
    const X = 1565; g.fillStyle = '#efe3cf'; g.fillRect(X - 265, H - 34, 560, 9); g.fillStyle = '#2a2036'; g.fillRect(X - 250, H - 25, 530, 25); g.fillStyle = '#ffd98e'; for (let k = 0; k < 44; k++) if (k % 5) g.fillRect(X - 244 + k * 12, H - 18, 8, 10);
    for (const x of [-34, 10]) { const t = g.createLinearGradient(X + x, 0, X + x + 27, 0); t.addColorStop(0, '#fff0d6'); t.addColorStop(1, '#b89a92'); g.fillStyle = t; g.fillRect(X + x, H - 300, 27, 268); g.fillStyle = 'rgba(40,28,60,.75)'; g.fillRect(X + x + 5, H - 292, 17, 252); for (let k = 0; k < 28; k++) for (let q = 0; q < 3; q++) if (r() > .42) { g.fillStyle = `rgba(255,222,150,${.5 + r() * .5})`; g.fillRect(X + x + 6.5 + q * 5.2, H - 288 + k * 8.8, 3.8, 5); } } g.fillStyle = '#e9d8c4'; g.fillRect(X - 8, H - 182, 20, 12);
    g.fillStyle = '#f6ead6'; g.beginPath(); g.moveTo(X - 218, H - 34); g.bezierCurveTo(X - 196, H - 82, X - 112, H - 82, X - 90, H - 34); g.fill();
    const b = g.createLinearGradient(0, H - 92, 0, H - 34); b.addColorStop(0, '#fff3de'); b.addColorStop(1, '#a98c92'); g.fillStyle = b; g.beginPath(); g.moveTo(X + 82, H - 88); g.lineTo(X + 268, H - 88); g.bezierCurveTo(X + 246, H - 48, X + 214, H - 34, X + 205, H - 34); g.lineTo(X + 145, H - 34); g.bezierCurveTo(X + 136, H - 34, X + 104, H - 48, X + 82, H - 88); g.fill();
    // Catedral: dezesseis colunas curvas em volta do vitral
    const C = 590, A = 232, perfil = (u) => { const v = 1 - u; return 34 + 92 * Math.max(0, v - .22) ** 1.6 + 26 * Math.max(0, .22 - v) / .22; }; // meia largura em função da altura (0 a 1)
    const vid = g.createLinearGradient(0, H - A, 0, H); vid.addColorStop(0, '#5aa0c8'); vid.addColorStop(.5, '#3f7fb0'); vid.addColorStop(1, '#f1c27a'); g.fillStyle = vid; g.beginPath(); for (let k = 0; k <= 30; k++) g.lineTo(C - perfil(k / 30 * .86), H - k / 30 * .86 * A); for (let k = 30; k >= 0; k--) g.lineTo(C + perfil(k / 30 * .86), H - k / 30 * .86 * A); g.fill();
    for (let k = 0; k < 11; k++) { const a = Math.cos(k / 10 * Math.PI); g.strokeStyle = k % 10 === 0 || k === 5 ? '#fff6e4' : '#f0dfc8'; g.lineWidth = 7.5 - Math.abs(a) * 2; g.lineCap = 'round'; g.beginPath(); for (let q = 0; q <= 30; q++) g.lineTo(C + a * perfil(q / 30), H - q / 30 * A); g.stroke(); }
    g.strokeStyle = '#fff6e4'; g.lineWidth = 4; g.beginPath(); g.moveTo(C, H - A * .86); g.lineTo(C, H - A - 46); g.moveTo(C - 13, H - A - 28); g.lineTo(C + 13, H - A - 28); g.stroke();
  };
  luz(590, H - 60, 330, .34); luz(1575, H - 90, 420, .36); cena();
  // reflexo
  g.save(); g.beginPath(); g.rect(0, H, w, h - H); g.clip(); g.translate(0, 2 * H); g.scale(1, -1); g.globalAlpha = .26; s = 4242; cena(); g.restore();
  for (let i = 0; i < 130; i++) { const y = H + r() ** 1.3 * (h - H); g.fillStyle = `rgba(255,190,130,${.05 + r() * .13})`; g.fillRect(r() * w, y, 40 + r() * 190, 1.6); }
  // copas de árvores na margem
  for (let x = -20; x < w + 40; x += 20 + r() * 26) { if ((x > 455 && x < 725) || (x > 1290 && x < 1870)) continue; g.fillStyle = `rgb(${20 + r() * 12 | 0},${20 + r() * 14 | 0},${36 + r() * 10 | 0})`; g.beginPath(); g.arc(x, H - 4 - r() * 10, 14 + r() * 24, Math.PI, 0); g.fill(); }
});
