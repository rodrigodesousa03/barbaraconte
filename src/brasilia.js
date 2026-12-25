import { tela } from './texturas.js';
// Vistas das janelas: Brasília ao entardecer. 2048 px = 3,6 m; `chao` é a altura do horizonte acima da base.
const vista = (semente, chao, escala, livres, luzes, desenhar) => () => tela(2048 * escala, 1934 * escala, (g) => {
  g.scale(escala, escala); const w = 2048, h = 1934;
  let s = semente; const r = () => (s = s * 16807 % 2147483647) / 2147483647, H = h - chao;
  const ceu = g.createLinearGradient(0, 0, 0, H); [[0, '#0a1230'], [.4, '#1c2c62'], [.66, '#4a4482'], [.82, '#a3527a'], [.92, '#e8794f'], [1, '#ffc37a']].forEach(([p, c]) => ceu.addColorStop(p, c)); g.fillStyle = ceu; g.fillRect(0, 0, w, H);
  for (let i = 0; i < 230; i++) { const y = r() ** 1.5 * H * .72; g.fillStyle = `rgba(255,244,220,${(.25 + r() * .7) * (1 - y / H)})`; g.beginPath(); g.arc(r() * w, y, .8 + r() * 1.7, 0, 7); g.fill(); }
  if (semente === 77) { const x = 1500, y = 690, b = g.createRadialGradient(x, y, 20, x, y, 190); b.addColorStop(0, 'rgba(255,240,205,.4)'); b.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = b; g.fillRect(x - 200, y - 200, 400, 400); g.fillStyle = '#fff1d0'; g.beginPath(); g.arc(x, y, 44, .9, 4.6); g.quadraticCurveTo(x - 6, y + 4, x + 44 * Math.cos(.9), y + 44 * Math.sin(.9)); g.fill(); }
  for (let i = 0; i < 26; i++) { const y = H * (.7 + r() * .27), x = r() * w, l = 120 + r() * 420; const n = g.createLinearGradient(x - l, 0, x + l, 0), c = y > H * .86 ? '255,205,150' : '214,130,150'; n.addColorStop(0, `rgba(${c},0)`); n.addColorStop(.5, `rgba(${c},${.12 + r() * .22})`); n.addColorStop(1, `rgba(${c},0)`); g.fillStyle = n; g.beginPath(); g.ellipse(x, y, l, 3 + r() * 10, 0, 0, 7); g.fill(); }
  // cidade ao longe
  g.fillStyle = '#3a2748'; for (let x = 0; x < w; x += 16 + r() * 34) { const a = 14 + r() * 34, l = 14 + r() * 26; g.fillRect(x, H - a, l, a); } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,214,130,${.35 + r() * .6})`; g.fillRect(r() * w, H - 3 - r() * 34, 2.4, 2.4); }
  // chão e espelho d'água
  const agua = g.createLinearGradient(0, H, 0, h); agua.addColorStop(0, '#7d4658'); agua.addColorStop(.18, '#2b2348'); agua.addColorStop(1, '#0c0f22'); g.fillStyle = agua; g.fillRect(0, H, w, h - H);
  const luz = (x, y, a, b, c = '255,226,170') => { const l = g.createRadialGradient(x, y, 0, x, y, a); l.addColorStop(0, `rgba(${c},${b})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - a, y - a, a * 2, a * 2); };
  const cena = () => desenhar(g, H, r);
  for (const [x, y, a, b, c] of luzes) luz(x, H - y, a, b, c); cena();
  // margem de terra sob os prédios
  for (const [a, b] of livres) { g.fillStyle = '#1b1628'; g.beginPath(); g.ellipse((a + b) / 2, H, (b - a) / 2 + 70, 15, 0, 0, 7); g.fill(); }
  // reflexo: achatado, ondulado e sumindo na água, para não espelhar o prédio inteiro
  { const k = .45, fim = 165, c = document.createElement('canvas'), o = c.getContext('2d'); c.width = w * escala; c.height = fim * escala; o.scale(escala, escala); o.save(); o.translate(0, H * k); o.scale(1, -k); s = 4242; desenhar(o, H, r); o.restore();
    const f = o.createLinearGradient(0, 0, 0, fim); f.addColorStop(0, 'rgba(0,0,0,.3)'); f.addColorStop(.45, 'rgba(0,0,0,.13)'); f.addColorStop(1, 'rgba(0,0,0,0)'); o.globalCompositeOperation = 'destination-in'; o.fillStyle = f; o.fillRect(0, 0, w, fim);
    for (let y = 0; y < fim; y += 4) { g.globalAlpha = .7 + .3 * Math.sin(y * .55); g.drawImage(c, 0, y * escala, c.width, 4 * escala, Math.sin(y * .42) * (2 + y * .07), H + 12 + y, w, 4); } g.globalAlpha = 1; }
  for (let i = 0; i < 130; i++) { const y = H + r() ** 1.3 * (h - H); g.fillStyle = `rgba(255,190,130,${.05 + r() * .13})`; g.fillRect(r() * w, y, 40 + r() * 190, 1.6); }
  // copas de árvores na margem
  for (let x = -20; x < w + 40; x += 20 + r() * 26) { if (livres.some(([a, b]) => x > a && x < b)) continue; g.fillStyle = `rgb(${20 + r() * 12 | 0},${20 + r() * 14 | 0},${36 + r() * 10 | 0})`; g.beginPath(); g.arc(x, H - 4 - r() * 10, 14 + r() * 24, Math.PI, 0); g.fill(); }
});

export const eixo = vista(77, 228, 1, [[455, 725], [1290, 1870]], [[590, 60, 330, .34], [1575, 90, 420, .36]], (g, H, r) => {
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
});

const CLARO = '#fbefdb';
// três arcos que cruzam a pista em diagonal, com os cabos em leque
export const ponte = vista(311, 520, .5, [], [[480, 120, 380, .22], [1024, 120, 380, .22], [1568, 120, 380, .22]], (g, H) => {
  const pista = (x) => H - 78 - 26 * Math.sin(x / 2048 * Math.PI); g.lineCap = 'round';
  [[470, 1], [1024, -1], [1578, 1]].forEach(([c, d]) => { const p = (u) => { const x = c + (u - .5) * 540; return [x + d * Math.sin(u * Math.PI) * 46, H + 6 - Math.sin(u * Math.PI) ** .82 * 330]; };
    g.strokeStyle = 'rgba(255,240,220,.62)'; g.lineWidth = 2.2; for (let k = 3; k <= 17; k++) { const [x, y] = p(k / 20), q = c + (k / 20 - .5) * 400 - d * 20; if (y < pista(q)) { g.beginPath(); g.moveTo(x, y); g.lineTo(q, pista(q)); g.stroke(); } }
    for (const [l, cor] of [[21, '#a98a94'], [13, CLARO]]) { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); for (let k = 0; k <= 50; k++) g.lineTo(...p(k / 50)); g.stroke(); } g.fillStyle = '#d9c4b8'; for (const u of [0, 1]) { const [x] = p(u); g.fillRect(x - 24, H - 12, 48, 16); } });
  g.strokeStyle = '#efe0cc'; g.lineWidth = 15; g.beginPath(); for (let x = -20; x <= 2070; x += 30) g.lineTo(x, pista(x)); g.stroke(); g.strokeStyle = '#5a4258'; g.lineWidth = 6; g.beginPath(); for (let x = -20; x <= 2070; x += 30) g.lineTo(x, pista(x) + 10); g.stroke();
  g.fillStyle = '#ffd98e'; for (let x = 20; x < 2048; x += 46) { g.beginPath(); g.arc(x, pista(x) - 17, 4, 0, 7); g.fill(); }
});
// Palácio da Alvorada: colunas em losango curvo diante do vidro aceso, e a capela à esquerda
export const alvorada = vista(523, 520, .5, [[180, 1880]], [[1090, 90, 760, .3]], (g, H) => {
  const x0 = 480, n = 11, m = 118, a = 205, f = H - a; const v = g.createLinearGradient(0, f, 0, H); v.addColorStop(0, '#ffcf7d'); v.addColorStop(1, '#c97a4c'); g.fillStyle = v; g.fillRect(x0 + 40, f + 6, n * m - 80, a - 18); g.strokeStyle = 'rgba(60,34,46,.6)'; g.lineWidth = 3; for (let x = x0 + 60; x < x0 + n * m - 50; x += 39) { g.beginPath(); g.moveTo(x, f); g.lineTo(x, H - 12); g.stroke(); }
  g.fillStyle = '#e4d0be'; g.fillRect(x0 - 16, H - 14, n * m + 32, 14); g.fillStyle = CLARO; g.fillRect(x0 - 26, f - 14, n * m + 52, 20);
  for (let k = 0; k <= n; k++) { const x = x0 + k * m, e = k ? m / 2 : 0, d = k < n ? m / 2 : 0, b = H - 52, t = g.createLinearGradient(x - m / 2, 0, x + m / 2, 0); t.addColorStop(0, '#fff8ea'); t.addColorStop(.52, '#fbeedb'); t.addColorStop(.54, '#cdb3ae'); t.addColorStop(1, '#b99aa0'); g.fillStyle = t; g.beginPath(); g.moveTo(x - 3, f); g.quadraticCurveTo(x - 7, b - 30, x - e, b); g.quadraticCurveTo(x - 9, H - 34, x - 3, H); g.lineTo(x + 3, H); g.quadraticCurveTo(x + 9, H - 34, x + d, b); g.quadraticCurveTo(x + 7, b - 30, x + 3, f); g.fill(); }
  g.fillStyle = CLARO; g.beginPath(); g.moveTo(235, H); g.bezierCurveTo(240, H - 90, 262, H - 170, 300, H - 232); g.bezierCurveTo(306, H - 150, 330, H - 80, 392, H - 62); g.lineTo(392, H); g.fill(); g.fillStyle = '#c4a8a6'; g.beginPath(); g.moveTo(300, H - 232); g.bezierCurveTo(306, H - 150, 330, H - 80, 392, H - 62); g.lineTo(392, H); g.lineTo(330, H); g.bezierCurveTo(312, H - 80, 302, H - 150, 300, H - 232); g.fill(); g.strokeStyle = CLARO; g.lineWidth = 5; g.beginPath(); g.moveTo(300, H - 228); g.lineTo(300, H - 292); g.moveTo(285, H - 270); g.lineTo(315, H - 270); g.stroke();
});
// Museu Nacional: a cúpula com a rampa em anel; ao fundo, o Memorial JK
export const museu = vista(907, 520, .5, [[270, 490], [680, 1700]], [[1110, 150, 620, .28], [380, 200, 240, .26]], (g, H) => {
  const c = 1110, R = 410, a = 318, anel = (de, ate, l, cor) => { g.strokeStyle = cor; g.lineWidth = l; g.lineCap = 'butt'; g.beginPath(); g.ellipse(c + 292, H - 176, 262, 44, -.05, de, ate); g.stroke(); };
  anel(Math.PI * 1.02, Math.PI * 2, 17, '#bfa3a6');
  const d = g.createRadialGradient(c - 150, H - 270, 40, c, H - 60, 470); d.addColorStop(0, '#fff3e0'); d.addColorStop(.5, '#f0cdb4'); d.addColorStop(1, '#8a6482'); g.fillStyle = d; g.beginPath(); g.ellipse(c, H, R, a, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#3b2742'; g.beginPath(); g.ellipse(c - 40, H - 96, 62, 40, 0, Math.PI, 0); g.fill(); g.fillStyle = '#ffd98e'; g.fillRect(c - 92, H - 100, 104, 8); g.fillStyle = '#f6e6d2'; g.beginPath(); g.moveTo(c - 96, H - 94); g.lineTo(c + 18, H - 94); g.lineTo(c - 210, H + 2); g.lineTo(c - 420, H + 2); g.fill(); g.strokeStyle = '#b99aa0'; g.lineWidth = 5; g.beginPath(); g.moveTo(c + 18, H - 94); g.lineTo(c - 210, H); g.stroke();
  anel(0, Math.PI * .8, 21, '#fff6e6'); anel(0, Math.PI * .8, 5, '#b99aa0');
  const X = 380; g.save(); g.translate(X, H); g.scale(.78, .78); g.translate(-X, -H); g.fillStyle = '#efe0cc'; g.beginPath(); g.moveTo(X - 17, H); g.lineTo(X - 9, H - 400); g.lineTo(X + 9, H - 400); g.lineTo(X + 17, H); g.fill(); g.strokeStyle = CLARO; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + 30, H - 396); g.bezierCurveTo(X - 62, H - 402, X - 62, H - 520, X + 36, H - 530); g.stroke(); g.fillStyle = '#3b2742'; g.beginPath(); g.arc(X + 2, H - 462, 8, 0, 7); g.fill(); g.fillRect(X - 6, H - 454, 15, 50); g.fillStyle = '#e4d0be'; g.fillRect(X - 96, H - 24, 192, 24); g.restore();
});
// Torre de TV: base de concreto, mirante e treliça; na frente, os jatos da fonte luminosa
export const torre = vista(1301, 520, .5, [[640, 1410]], [[1024, 90, 560, .24, '150,190,255'], [1024, 420, 340, .22]], (g, H, r) => {
  const c = 1024, B = H - 235, meia = (y) => 66 * (1 - (B - y) / 700) + 5, topo = B - 640; g.lineCap = 'round';
  g.fillStyle = '#e8d6c4'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * 168, H); g.quadraticCurveTo(c + s * 84, H - 110, c + s * 62, B); g.lineTo(c + s * 22, B); g.quadraticCurveTo(c + s * 34, H - 100, c + s * 112, H); g.fill(); } g.fillStyle = '#bfa3a6'; g.beginPath(); g.moveTo(c - 15, H); g.lineTo(c - 12, B); g.lineTo(c + 12, B); g.lineTo(c + 15, H); g.fill();
  g.fillStyle = CLARO; g.beginPath(); g.moveTo(c - 150, B - 34); g.lineTo(c + 150, B - 34); g.lineTo(c + 118, B + 8); g.lineTo(c - 118, B + 8); g.fill(); g.fillStyle = '#ffd07c'; g.fillRect(c - 128, B - 24, 256, 14);
  g.strokeStyle = '#f4dcc8'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * meia(B - 34), B - 34); g.lineTo(c + s * meia(topo), topo); g.stroke(); } g.lineWidth = 3; g.strokeStyle = 'rgba(244,220,200,.85)'; for (let y = B - 34, k = 0; y > topo + 20; k++) { const p = 46 - k * 1.4, z = Math.max(topo, y - p); g.beginPath(); g.moveTo(c - meia(y), y); g.lineTo(c + meia(z), z); g.moveTo(c + meia(y), y); g.lineTo(c - meia(z), z); g.moveTo(c - meia(z), z); g.lineTo(c + meia(z), z); g.stroke(); y = z; }
  g.fillStyle = '#f4dcc8'; for (const [y, l] of [[B - 300, 50], [B - 470, 36]]) g.fillRect(c - l, y, l * 2, 13); g.lineWidth = 5; g.strokeStyle = '#f4dcc8'; g.beginPath(); g.moveTo(c, topo); g.lineTo(c, topo - 120); g.stroke(); g.fillStyle = '#ff5a48'; for (const y of [topo - 122, B - 304]) { g.beginPath(); g.arc(c, y, 7, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 25; k++) { const x = c + (k - 12) * 34, a = 70 + 95 * Math.cos((k - 12) / 12 * 1.35) + r() * 24, j = g.createLinearGradient(0, H - a, 0, H), t = ['120,180,255', '200,140,255', '255,150,190'][k % 3]; j.addColorStop(0, `rgba(${t},.08)`); j.addColorStop(1, `rgba(${t},.75)`); g.strokeStyle = j; g.lineWidth = 7; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 2, H - a * 1.25, x + (k < 12 ? -13 : 13), H - a * .5); g.stroke(); } g.globalCompositeOperation = 'source-over';
});
// Santuário Dom Bosco: caixa de colunas em arco ogival, com os vitrais azuis acesos por dentro
export const santuario = vista(1709, 520, .5, [[480, 1570]], [[1024, 170, 760, .42, '90,140,255']], (g, H, r) => {
  const n = 13, m = 78, x0 = 1024 - n * m / 2, a = 330, f = H - a, base = H - 14;
  g.fillStyle = '#d9c4b8'; g.fillRect(x0 - 20, f, n * m + 40, a);
  for (let k = 0; k < n; k++) { const x = x0 + k * m + 9, l = m - 18, c = x + l / 2; g.save(); g.beginPath(); g.moveTo(x, base); g.lineTo(x, f + 108); g.quadraticCurveTo(x + 2, f + 52, c, f + 22); g.quadraticCurveTo(x + l - 2, f + 52, x + l, f + 108); g.lineTo(x + l, base); g.closePath(); g.clip();
    const v = g.createLinearGradient(0, f, 0, H); v.addColorStop(0, '#1b2f9a'); v.addColorStop(.55, '#3568e0'); v.addColorStop(1, '#8a6ae0'); g.fillStyle = v; g.fillRect(x, f, l, a);
    for (let y = f + 14; y < base; y += 12) for (let q = 0; q < 5; q++) { const t = r(); g.fillStyle = t > .9 ? 'rgba(236,190,255,.75)' : t > .62 ? 'rgba(130,190,255,.6)' : t > .3 ? 'rgba(60,100,235,.55)' : 'rgba(16,26,110,.5)'; g.fillRect(x + q * l / 5 + 1, y + 1, l / 5 - 2, 10); }
    g.restore(); g.strokeStyle = '#fff3e0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, base); g.lineTo(x, f + 108); g.quadraticCurveTo(x + 2, f + 52, c, f + 22); g.quadraticCurveTo(x + l - 2, f + 52, x + l, f + 108); g.lineTo(x + l, base); g.stroke(); }
  g.fillStyle = CLARO; g.fillRect(x0 - 28, f - 10, n * m + 56, 18); g.fillStyle = '#b99aa0'; g.fillRect(x0 - 28, base, n * m + 56, 14);
  const C = 1024; g.fillStyle = '#3a2430'; g.fillRect(C - 26, base - 96, 52, 96); g.fillStyle = '#ffd98e'; g.fillRect(C - 20, base - 90, 18, 90); g.fillRect(C + 2, base - 90, 18, 90);
});
