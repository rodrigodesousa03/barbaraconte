import * as THREE from 'three';
import { blocosDoLivro, linhaDoTempo } from './extras.js';
import { gravura } from './gravuras.js';
import { logo } from './logos.js';
import { capas } from './capas.js';
import { diplomas } from './diplomas.js';

export const VERMELHO = '#d2281e';
let semente = 7;
export const rnd = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };
export const entre = (a, b) => a + rnd() * (b - a);

export function tela(w, h, desenhar, { srgb = true, repetir = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d', { willReadFrequently: true }), w, h); // desenha na CPU, aos poucos, sem entupir a placa de vídeo durante a abertura
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export const madeira = () => tela(512, 512, (g, w, h) => {
  g.fillStyle = '#6b3f22'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, a = entre(.04, .2), am = entre(2, 9), f = entre(.004, .012), p = rnd() * 9;
    g.strokeStyle = rnd() > .45 ? `rgba(30,12,4,${a})` : `rgba(196,128,72,${a * .7})`;
    g.lineWidth = entre(.6, 3);
    g.beginPath();
    for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * f * 2 + p) * am, y);
    g.stroke();
  }
}, { repetir: true });

// Lombadas dos livros de fundo: tons claros, multiplicados pela cor de cada exemplar.
export function lombadas(v) {
  const base = tela(128, 512, (g, w, h) => {
    g.fillStyle = '#cfcac2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,250,240' : '20,10,5'},${rnd() * .09})`; g.fillRect(rnd() * w, rnd() * h, entre(1, 5), entre(1, 14)); }
    const s = g.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, 'rgba(0,0,0,.5)'); s.addColorStop(.3, 'rgba(255,255,255,.1)'); s.addColorStop(.7, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  const ouro = tela(128, 512, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a441'; g.strokeStyle = '#d9a441';
    const faixa = (y, e) => g.fillRect(0, y, w, e);
    if (v === 0) { [40, 52, 150, 158, 370, 378, 460, 472].forEach((y, i) => faixa(y, i % 2 ? 3 : 6)); g.lineWidth = 4; for (let y = 190; y < 350; y += 26) g.fillRect(44, y, 40, 9); }
    if (v === 1) { for (let y = 60; y < 480; y += 84) { faixa(y, 7); g.beginPath(); g.arc(64, y + 44, 12, 0, 7); g.fill(); } }
    if (v === 2) { faixa(90, 4); faixa(420, 4); for (let i = 0; i < 9; i++) g.fillRect(50, 130 + i * 28, 28, entre(10, 22)); }
    if (v === 3) { faixa(30, 14); faixa(468, 14); g.lineWidth = 5; g.strokeRect(26, 90, 76, 110); g.fillRect(44, 120, 40, 8); g.fillRect(44, 142, 40, 8); }
  });
  return { base, ouro };
}

export const piso = () => tela(2048, 2048, (g, w) => {
  const c = w / 2; g.translate(c, c);
  g.fillStyle = '#1a1512'; g.fillRect(-c, -c, w, w);
  const N = 24;
  const aneis = [[1000, 760, '#c8b79c', '#4a2219'], [740, 560, '#2a2f38', '#bda98a'], [540, 400, '#8a3524', '#d8c8ac']];
  for (const [r1, r0, a, b] of aneis) for (let i = 0; i < N * 2; i++) {
    const t0 = i * Math.PI / N, t1 = t0 + Math.PI / N;
    g.fillStyle = i % 2 ? a : b; g.beginPath(); g.arc(0, 0, r1, t0, t1); g.arc(0, 0, r0, t1, t0, true); g.fill();
    g.fillStyle = i % 2 ? b : a; g.beginPath();
    const tm = (t0 + t1) / 2, rm = (r0 + r1) / 2, d = (r1 - r0) * .3;
    g.moveTo(Math.cos(tm) * (rm + d), Math.sin(tm) * (rm + d)); g.lineTo(Math.cos(tm + .03) * rm, Math.sin(tm + .03) * rm);
    g.lineTo(Math.cos(tm) * (rm - d), Math.sin(tm) * (rm - d)); g.lineTo(Math.cos(tm - .03) * rm, Math.sin(tm - .03) * rm); g.fill();
  }
  g.strokeStyle = '#c9983f'; for (const r of [1004, 750, 550, 396]) { g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(255,245,230,${rnd() * .06})`; g.lineWidth = entre(1, 4); let x = entre(-c, c), y = entre(-c, c); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += entre(-40, 40), y += entre(-40, 40)); g.stroke(); }
});

export const tapete = () => tela(1024, 1024, (g, w) => {
  const c = w / 2; g.translate(c, c);
  const disco = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  disco(512, '#c49a4a'); disco(500, '#5c0f18'); disco(452, '#c49a4a'); disco(446, '#1c2c44'); disco(372, '#c49a4a'); disco(366, '#6e121d');
  for (let i = 0; i < 32; i++) { g.save(); g.rotate(i * Math.PI / 16); g.translate(0, -409); g.fillStyle = i % 2 ? '#d6b063' : '#a32530'; g.beginPath(); g.ellipse(0, 0, 14, 28, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); g.strokeStyle = '#c49a4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -120); g.bezierCurveTo(90, -200, 60, -300, 0, -345); g.bezierCurveTo(-60, -300, -90, -200, 0, -120); g.stroke(); g.restore(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '0,0,0' : '255,220,190'},.07)`; g.fillRect(entre(-c, c), entre(-c, c), 3, 3); }
});

export const vitral = () => tela(1024, 1024, (g, w) => {
  const c = w / 2; g.translate(c, c); g.fillStyle = '#0a0a0c'; g.fillRect(-c, -c, w, w);
  const cores = ['#2f6fb0', '#f3d58a', '#b3262a', '#7fb7d8', '#e9e2c8', '#2d7f73'];
  const petala = (r0, r1, n, larg, cor, giro = 0) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i + giro) * 2 * Math.PI / n); g.fillStyle = cor(i); g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(larg, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(-larg, -(r0 + r1) / 2, 0, -r0); g.fill(); g.strokeStyle = '#0a0a0c'; g.lineWidth = 8; g.stroke(); g.restore(); } };
  for (let i = 0; i < 48; i++) { g.fillStyle = cores[i % 2 ? 3 : 4]; g.beginPath(); g.arc(0, 0, 505, i * Math.PI / 24 + .012, (i + 1) * Math.PI / 24 - .012); g.arc(0, 0, 130, (i + 1) * Math.PI / 24 - .03, i * Math.PI / 24 + .03, true); g.fill(); }
  petala(300, 495, 24, 70, i => cores[i % 2 ? 0 : 2]); petala(170, 390, 12, 110, () => cores[1]); petala(190, 330, 12, 70, () => cores[0], .5); petala(20, 200, 12, 60, i => cores[i % 2 ? 2 : 5]);
  g.fillStyle = cores[1]; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill();
});

export const janela = () => tela(512, 768, (g, w, h) => {
  g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, w, h);
  const cores = ['#24507d', '#3a78a8', '#c9a75c', '#7fb0c9', '#8f2328', '#d9cfae'];
  for (let y = -1; y < 13; y++) for (let x = -1; x < 9; x++) {
    const cx = x * 64 + (y % 2 ? 32 : 0) + 32, cy = y * 62 + 31;
    g.fillStyle = cores[(x * 3 + y * 5 + 40) % 7 === 0 ? 4 : (x + y * 2 + 40) % 5 === 0 ? 2 : (x * y + 40) % 3 === 0 ? 3 : (x + y) % 2 ? 0 : 1];
    g.beginPath(); g.moveTo(cx, cy - 58); g.lineTo(cx + 29, cy); g.lineTo(cx, cy + 58); g.lineTo(cx - 29, cy); g.fill();
  }
});

export const ceu = () => tela(2048, 1024, (g, w, h) => {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#27506a'); d.addColorStop(1, '#10283c');
  g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e2b45a';
  for (let y = 0; y < 12; y++) for (let x = 0; x < 48; x++) {
    const px = (x + (y % 2) / 2) * w / 48, py = 40 + y * h / 12, r = 9;
    g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = k % 2 ? r * .35 : r; g.lineTo(px + Math.cos(a) * q * .7, py + Math.sin(a) * q); } g.fill();
  }
});

export const brilho = () => tela(128, 128, (g) => {
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,150,1)'); d.addColorStop(.25, 'rgba(255,170,90,.35)'); d.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = d; g.fillRect(0, 0, 128, 128);
});

export const cortePaginas = () => tela(64, 256, (g, w, h) => {
  g.fillStyle = '#e6d9bd'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(90,60,30,${rnd() * .35})`; g.fillRect(x, 0, 1, h); }
});

// ---- Livros do currículo ----
export const TITULO = '"Gloock", Georgia, serif', TEXTO = '"Literata Variable", Georgia, serif';

function ajustar(g, txt, max, tam, fam) { do { g.font = `${tam}px ${fam}`; if (g.measureText(txt).width <= max) break; tam -= 2; } while (tam > 20); return tam; }
export function quebrar(g, txt, max) {
  const out = []; let l = '';
  for (const p of txt.split(' ')) { const t = l ? l + ' ' + p : p; if (g.measureText(t.replaceAll('*', '')).width > max && l) { out.push(l); l = p; } else l = t; }
  if (l) out.push(l); return out;
}
function couro(g, w, h, cor) {
  g.fillStyle = cor; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,235,210' : '0,0,0'},${rnd() * .07})`; g.fillRect(rnd() * w, rnd() * h, entre(1, 4), entre(1, 4)); }
}
// devolve cor + máscara metálica, para o dourado refletir a biblioteca
function gravado(w, h, cor, desenhar) {
  const claro = cor === '#b98a2e'; // sobre couro amarelo, a gravação é em tinta escura
  const map = tela(w, h, (g) => { couro(g, w, h, cor); g.fillStyle = g.strokeStyle = claro ? '#2a1507' : '#ffd98a'; desenhar(g); });
  const metal = tela(w, h, (g) => { g.fillStyle = '#00b400'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = claro ? '#00b400' : '#006a58'; desenhar(g); }, { srgb: false });
  return { map, metal };
}
// Brochura: acabamento de livro publicado, sem dourado
function impresso(w, h, desenhar) {
  return { map: tela(w, h, desenhar), metal: tela(4, 4, (g) => { g.fillStyle = '#006a00'; g.fillRect(0, 0, 4, 4); }, { srgb: false }) };
}
const lombadaBrochura = (l) => impresso(256, 1280, (g) => {
  g.fillStyle = l.cor; g.fillRect(0, 0, 256, 1280); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 1090, 256, 4); g.fillRect(0, 150, 256, 4);
  g.save(); g.translate(128, 620); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; ajustar(g, l.lombada, 850, 116, TITULO); g.fillText(l.lombada, 0, 6); g.restore();
  g.textAlign = 'center'; g.font = `600 40px ${TEXTO}`; g.fillText('B. Conte', 128, 100); g.font = `64px ${TITULO}`; g.fillText(l.periodo.match(/\d{4}/)[0], 128, 1190);
});
const capaBrochura = (l) => impresso(768, 1088, (g) => {
  if (capas[l.id]) return void g.drawImage(capas[l.id], 0, 0, 768, 1088);
  // sem capa disponível: composição própria, com a gravura do volume
  g.fillStyle = l.cor; g.fillRect(0, 0, 768, 1088); g.fillStyle = '#f4ead3'; g.fillRect(0, 150, 768, 440); gravura(g, l.id, 384, 370, 1.3);
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `600 40px ${TEXTO}`; g.fillText(l.autoria, 64, 96);
  let tam = 84, ls; do { g.font = `${tam}px ${TITULO}`; ls = quebrar(g, l.titulo, 640); tam -= 4; } while (ls.some(x => g.measureText(x).width > 640) || ls.length > 3);
  ls.forEach((s, i) => g.fillText(s, 64, 690 + i * tam * 1.14)); g.font = `34px ${TEXTO}`; const ss = quebrar(g, l.sub, 640); ss.forEach((s, i) => g.fillText(s, 64, 1000 + (i - ss.length + 1) * 44));
});
export const texLombada = (l) => l.brochura ? lombadaBrochura(l) : gravado(256, 1280, l.cor, (g) => {
  for (const y of [50, 74, 330, 1010, 1206, 1230]) g.fillRect(0, y, 256, y === 74 || y === 1206 ? 4 : 10);
  g.save(); g.translate(128, 670); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle';
  ajustar(g, l.lombada, 620, 124, TITULO); g.fillText(l.lombada, 0, 6); g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? 22 : 66; g.lineTo(128 + Math.cos(a) * r, 204 + Math.sin(a) * r); } g.fill();
  const anos = l.periodo.match(/\d{4}/g);
  if (anos) { g.font = `56px ${TITULO}`; anos.length > 1 ? (g.fillText(anos[0], 128, 1076), g.fillText(anos[1], 128, 1146)) : g.fillText(anos[0], 128, 1110); }
  else { g.beginPath(); g.arc(128, 1110, 34, 0, 7); g.fill(); }
});
export const texCapa = (l) => l.brochura ? capaBrochura(l) : gravado(768, 1088, l.cor, (g) => {
  g.lineWidth = 8; g.strokeRect(44, 44, 680, 1000); g.lineWidth = 3; g.strokeRect(64, 64, 640, 960);
  for (const [x, y] of [[64, 64], [704, 64], [64, 1024], [704, 1024]]) { g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.font = `92px ${TITULO}`;
  let tam = 92; let ls; do { g.font = `${tam}px ${TITULO}`; ls = quebrar(g, l.titulo, 540); tam -= 4; } while (ls.some(x => g.measureText(x).width > 550) || ls.length > 4);
  ls.forEach((s, i) => g.fillText(s, 384, 380 + (i - (ls.length - 1) / 2) * tam * 1.15));
  g.fillRect(324, 620, 120, 6);
  g.font = `500 38px ${TEXTO}`; quebrar(g, l.sub, 520).forEach((s, i) => g.fillText(s, 384, 710 + i * 52));
  g.font = `48px ${TITULO}`; g.fillText(l.periodo, 384, 930);
});

export const PW = 1024, PH = 1451;
const M = 104;
function papel(g, lado) {
  g.fillStyle = '#f4ead3'; g.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,80,40,${rnd() * .06})`; g.fillRect(rnd() * PW, rnd() * PH, entre(1, 7), entre(1, 3)); }
  const s = lado ? g.createLinearGradient(0, 0, 260, 0) : g.createLinearGradient(PW, 0, PW - 260, 0);
  s.addColorStop(0, 'rgba(70,40,15,.5)'); s.addColorStop(.25, 'rgba(90,55,20,.17)'); s.addColorStop(1, 'rgba(90,55,20,0)');
  g.fillStyle = s; g.fillRect(0, 0, PW, PH);
}
function grifo(g, x0, x1, y) {
  g.strokeStyle = VERMELHO; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 - 3, y + 2);
  const n = Math.max(2, Math.round((x1 - x0) / 60)); for (let i = 1; i <= n; i++) g.lineTo(x0 + (x1 - x0) * i / n + 2, y + entre(-3, 3)); g.stroke();
}
function linhaRica(g, txt, x, y, est) { // alterna o grifo a cada *
  for (const [i, p] of txt.split('*').entries()) { if (i) est.on = !est.on; if (!p) continue; const w = g.measureText(p).width; g.fillText(p, x, y); if (est.on) { grifo(g, x, x + w, y + 14); g.fillStyle = '#241710'; } x += w; }
}
const TINTA = '#241710';
export function paginas(l) {
  const med = document.createElement('canvas').getContext('2d');
  const estilos = { h: { f: `50px ${TITULO}`, a: 64, antes: 44, r: 0 }, p: { f: `40px ${TEXTO}`, a: 58, antes: 14, r: 0 }, li: { f: `40px ${TEXTO}`, a: 56, antes: 16, r: 44 }, gl: { f: `38px ${TEXTO}`, a: 53, antes: 24, r: 0 } };
  const altura = { num: 190, par: 76, sinais: 560, tempo: 1155 };
  const topo = 160, fim = PH - 130, pags = [[]]; let y = topo;
  const nova = () => { pags.push([]); y = topo; };
  const por = (blocos) => blocos.forEach(([t, a, b], bi) => {
    if (t === 'quebra') return void (y > topo && nova());
    if (t === 'junto') { // grupo opcional: só entra se couber inteiro, para não abrir página nova
      const h = a.reduce((s, [k, x]) => { const e = estilos[k]; med.font = e.f; return s + e.antes + e.a * quebrar(med, x, PW - 2 * M - e.r).length; }, 0);
      if (y + Math.max(h, 310) <= fim) por(a); return;
    }
    if (t === 'tempo' && y > topo) nova();
    if (altura[t]) { if (y + altura[t] > fim) nova(); pags.at(-1).push({ t, a, b, y }); y += altura[t]; return; }
    const e = estilos[t], txt = t === 'gl' ? `${a}: ${b}` : a; med.font = e.f; const ls = quebrar(med, txt, PW - 2 * M - e.r - (t === 'gl' ? 30 : 0));
    const prox = blocos[bi + 1], precisa = t === 'h' ? 64 + Math.min(altura[prox?.[0]] ?? 200, 700) : ls.length <= 3 || t === 'gl' ? ls.length * e.a : 2 * e.a;
    if (y > topo) y += e.antes;
    if (y + precisa > fim) nova();
    const est = { on: false };
    ls.forEach((s, i) => { if (y + e.a > fim) nova(); pags.at(-1).push({ t, s, y, e, est, ini: i === 0, termo: t === 'gl' && i === 0 ? a : null }); y += e.a; });
  });
  por(blocosDoLivro(l));
  if (pags.length % 2 === 0) pags.push(null); // a folha de rosto completa o par
  const total = pags.length + 1;
  const especial = {
    num(g, it) { g.font = `170px ${TITULO}`; g.fillStyle = '#a81f17'; g.fillText(it.a, M, it.y + 140); const w = g.measureText(it.a).width; g.fillStyle = TINTA; g.font = `38px ${TEXTO}`; const ls = quebrar(g, it.b, PW - 2 * M - w - 40); ls.forEach((s, i) => g.fillText(s, M + w + 40, it.y + 96 + (i - (ls.length - 1) / 2) * 50)); },
    par(g, it) { g.font = `40px ${TEXTO}`; g.fillStyle = TINTA; g.fillText(it.a, M, it.y + 52); g.font = `44px ${TITULO}`; g.fillText(it.b, PW / 2, it.y + 52); g.fillStyle = 'rgba(36,23,16,.25)'; g.fillRect(M, it.y + 73, PW - 2 * M, 2); },
    sinais(g, it) {
      const linhas = [['Suprimir', 'o texto texto', (x) => { g.moveTo(x + 122, 0); g.lineTo(x + 236, -14); g.stroke(); g.beginPath(); g.moveTo(x + 292, 8); g.bezierCurveTo(x + 340, -70, x + 270, -50, x + 300, -10); g.bezierCurveTo(x + 330, 10, x + 340, -20, x + 350, -30); }], ['Inserir', 'reviso', (x) => { g.moveTo(x + 106, 22); g.lineTo(x + 121, -6); g.lineTo(x + 136, 22); g.stroke(); g.font = `52px ${TITULO}`; g.fillStyle = VERMELHO; g.fillText('ra', x + 160, -14); }], ['Trocar a ordem', 'clara escrita', (x) => { g.moveTo(x, 14); g.bezierCurveTo(x + 40, 40, x + 90, 20, x + 98, -10); g.bezierCurveTo(x + 110, -70, x + 220, -60, x + 230, -34); }], ['Maiúscula', 'brasília', (x) => { for (const d of [12, 22, 32]) { g.moveTo(x, d); g.lineTo(x + 26, d); } }], ['Abrir parágrafo', 'fim. Começo', (x) => { g.moveTo(x + 84, 14); g.lineTo(x + 84, -44); g.lineTo(x + 116, -44); }]];
      linhas.forEach(([n, ex, risca], i) => { const yy = it.y + 78 + i * 104; g.font = `40px ${TITULO}`; g.fillStyle = TINTA; g.fillText(n, M, yy); g.font = `42px ${TEXTO}`; g.fillText(ex, 520, yy); g.save(); g.translate(0, yy); g.strokeStyle = VERMELHO; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); risca(520); g.stroke(); g.restore(); g.fillStyle = 'rgba(36,23,16,.2)'; g.fillRect(M, yy + 42, PW - 2 * M, 2); });
    },
    tempo(g, it) {
      g.font = `50px ${TITULO}`; g.fillStyle = TINTA; g.fillText('Linha do tempo', M, it.y + 44);
      const x0 = M, w = PW - 2 * M, X = (a) => x0 + (a - 2009) / 18 * w, y0 = it.y + 110, dy = 72;
      g.font = `30px ${TEXTO}`; for (const a of [2009, 2012, 2015, 2018, 2021, 2024]) { g.fillStyle = 'rgba(36,23,16,.2)'; g.fillRect(X(a), y0 + 14, 2, dy * linhaDoTempo.length); g.fillStyle = '#6b5540'; g.fillText(a, X(a), y0); }
      linhaDoTempo.forEach((v, i) => { const y = y0 + 28 + i * dy, a = X(v.a[0]), b = X(v.a[1] + 1), eu = v.id === it.a;
        g.fillStyle = eu ? '#c1221a' : v.f ? '#c49a4a' : '#5b4534'; g.fillRect(a, y, b - a - 4, 40);
        g.font = `${eu ? 700 : 400} 34px ${TEXTO}`; g.fillStyle = eu ? '#a81f17' : TINTA; const lw = g.measureText(v.nome).width, fora = b + 14 + lw < PW - M + 20; g.textAlign = fora ? 'left' : 'right'; g.fillText(v.nome, fora ? b + 12 : a - 14, y + 32); g.textAlign = 'left'; });
      const yl = y0 + 72 + linhaDoTempo.length * dy; g.font = `32px ${TEXTO}`; g.fillStyle = '#c49a4a'; g.fillRect(M, yl - 24, 30, 28); g.fillStyle = '#5b4534'; g.fillRect(M + 260, yl - 24, 30, 28); g.fillStyle = TINTA; g.fillText('Formação', M + 44, yl); g.fillText('Trabalho', M + 304, yl);
    },
  };
  const fazer = (i) => tela(PW, PH, (g) => {
    const lado = i % 2; papel(g, lado); g.fillStyle = TINTA;
    if (i === 0) {
      g.strokeStyle = 'rgba(36,23,16,.6)'; g.lineWidth = 3; g.strokeRect(70, 70, PW - 140, PH - 140); g.lineWidth = 8; g.strokeRect(84, 84, PW - 168, PH - 168);
      if (capas[l.id]) { // folha de rosto com a capa real da publicação
        const h = 720, w = h * .706, x = (PW - w) / 2, y = 140; g.save(); g.shadowColor = 'rgba(36,23,16,.45)'; g.shadowBlur = 34; g.shadowOffsetY = 14; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.restore(); g.drawImage(capas[l.id], x, y, w, h);
        g.textAlign = 'center'; g.fillStyle = TINTA; let t = 68, ls; do { g.font = `${t}px ${TITULO}`; ls = quebrar(g, l.titulo, 760); t -= 2; } while (ls.length > 2); let yy = 950; for (const s of ls) { g.fillText(s, PW / 2, yy); yy += t * 1.14; }
        g.font = `38px ${TEXTO}`; yy += 12; for (const s of quebrar(g, l.sub, 740)) { g.fillText(s, PW / 2, yy); yy += 50; } g.font = `50px ${TITULO}`; g.fillText(l.periodo, PW / 2, Math.max(yy + 46, 1250)); return;
      }
      if (!logo(g, l, PW / 2, 345, 560, l.id === 'receita' ? 330 : 240)) gravura(g, l.id, PW / 2, 345, 1.35);
      g.fillStyle = TINTA; g.textAlign = 'center'; let tam = 104, ls;
      do { g.font = `${tam}px ${TITULO}`; ls = quebrar(g, l.titulo, 740); tam -= 4; } while (ls.some(s => g.measureText(s).width > 760) || ls.length > 3);
      if (ls.length > 2) { tam = Math.min(tam, 84); g.font = `${tam}px ${TITULO}`; }
      let yy = ls.length > 2 ? 660 : 700; for (const s of ls) { g.fillText(s, PW / 2, yy); yy += tam * 1.12; }
      const larg = g.measureText(ls.at(-1)).width; grifo(g, PW / 2 - larg / 2, PW / 2 + larg / 2, yy - tam * 1.12 + 30);
      g.font = `42px ${TEXTO}`; yy += 34; for (const s of quebrar(g, l.sub, 700)) { g.fillText(s, PW / 2, yy); yy += 58; }
      g.font = `600 54px ${TEXTO}`; g.fillText(l.periodo, PW / 2, 1160);
      g.font = `36px ${TEXTO}`; if (l.detalhe) g.fillText(l.detalhe, PW / 2, 1226); if (l.local) g.fillText(l.local, PW / 2, 1280);
      if (l.nivel) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(PW / 2 + (k - 2) * 74, 1240, 24, 0, 7); g.lineWidth = 4; g.strokeStyle = TINTA; if (k < l.nivel) { g.fillStyle = '#a81f17'; g.fill(); } g.stroke(); }
      return;
    }
    const p = pags[i - 1];
    if (!p) { gravura(g, l.id, PW / 2, PH / 2 - 120, 1.1); g.fillStyle = TINTA; g.textAlign = 'center'; g.font = `60px ${TITULO}`; g.fillText('Fim', PW / 2, PH / 2 + 170); grifo(g, PW / 2 - 50, PW / 2 + 50, PH / 2 + 198); return; }
    p.forEach(it => {
      g.textAlign = 'left'; if (especial[it.t]) return especial[it.t](g, it);
      if (it.ini) it.est.on = false; g.font = it.e.f; g.fillStyle = TINTA;
      if (it.t === 'gl') { const x = M + (it.termo ? 0 : 30); if (it.termo) { const n = it.termo + ':'; g.font = `700 38px ${TEXTO}`; g.fillText(n, x, it.y + 38); const w = g.measureText(n).width; g.font = it.e.f; g.fillText(it.s.slice(n.length), x + w, it.y + 38); } else g.fillText(it.s, x, it.y + 38); return; }
      if (it.t === 'li' && it.ini) g.fillText('–', M, it.y + 40);
      linhaRica(g, it.s, M + it.e.r, it.y + 40, it.est);
    });
    g.font = `30px ${TEXTO}`; g.fillStyle = '#6b5540'; g.textAlign = lado ? 'right' : 'left'; g.fillText(l.lombada, lado ? PW - M : M, 92);
    g.textAlign = 'center'; g.fillText(String(i + 1), PW / 2, PH - 60);
  });
  return { total, fazer };
}
// quadros da parede: a digitalização real, quando existe; senão, uma peça ilustrativa do currículo, sem selo nem assinatura, para não se passarem por diplomas
const passe = (g, w, h, cor) => { g.fillStyle = '#e3d3b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7efdc'; g.fillRect(46, 46, w - 92, h - 92); g.strokeStyle = cor; g.lineWidth = 7; g.strokeRect(68, 68, w - 136, h - 136); g.lineWidth = 2; g.strokeRect(80, 80, w - 160, h - 160); };
// Digitalização real: cada tamanho da textura é reduzido direto do original, com nitidez e contraste próprios, para o diploma ficar bom também de longe.
const nivel = (real, w, h, n) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(real, 0, 0, w, h);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, .3 + n * .3); g.drawImage(real, 0, 0, w, h); if (n > 2) g.drawImage(real, 0, 0, w, h);
  if (!n || w < 32) return c; const f = g.getImageData(0, 0, w, h), o = f.data, a = o.slice(), k = .22;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let i = (y * w + x) * 4, e = i + 3; i < e; i++) o[i] = a[i] * (1 + 4 * k) - k * (a[i - 4] + a[i + 4] + a[i - w * 4] + a[i + w * 4]);
  g.putImageData(f, 0, 0); return c;
};
const texReal = (real, prop) => {
  let w = matchMedia('(pointer: coarse)').matches ? 1600 : 2048, h = Math.round(w * prop), n = 0; const ms = [];
  for (;;) { ms.push(nivel(real, w, h, n++)); if (w === 1 && h === 1) break; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); }
  const t = new THREE.CanvasTexture(ms[0]); t.colorSpace = THREE.SRGBColorSpace; t.mipmaps = ms; t.generateMipmaps = false; return t;
};
export const texQuadro = (l, prop) => { if (diplomas[l.id]) return texReal(diplomas[l.id], prop);
  const h = Math.round(1024 * prop); return tela(1024, h, (g) => {
  passe(g, 1024, h, l.cor); g.textAlign = 'center'; g.fillStyle = '#241710';
  if (!logo(g, l, 512, 172, 330, 96)) { g.font = `58px ${TITULO}`; g.fillText(l.curto, 512, 190); }
  let t = 84, ls; do { g.font = `${t}px ${TITULO}`; ls = quebrar(g, l.titulo, 790); t -= 4; } while (ls.length > 2 || ls.some(s => g.measureText(s).width > 800));
  g.fillStyle = '#241710'; let y = h * .5 - (ls.length - 1) * t * .56 + 10; for (const s of ls) { g.fillText(s, 512, y); y += t * 1.14; }
  const larg = g.measureText(ls.at(-1)).width; grifo(g, 512 - larg / 2, 512 + larg / 2, y - t * 1.14 + 24);
  g.fillStyle = '#241710'; g.font = `600 42px ${TEXTO}`; g.fillText('Bárbara Conte', 512, h - 205); g.font = `36px ${TEXTO}`; g.fillText(`${l.curto}, ${l.periodo}`, 512, h - 152); g.font = `22px ${TEXTO}`; g.fillStyle = '#6b5540'; g.fillText('Quadro ilustrativo', 512, h - 103);
}); };
export const texVerso = (l, prop) => { const h = Math.round(1024 * prop); return tela(1024, h, (g) => {
  let t = 40, ls; const montar = () => l.blocos.flatMap(([k, s]) => { g.font = k === 'h' ? `600 ${t * .72}px ${TEXTO}` : `${t}px ${TEXTO}`; return quebrar(g, s.replaceAll('*', ''), 800).map((x, i) => ({ k, x, i })); });
  const alt = () => ls.reduce((a, b) => a + (b.k === 'h' ? t * 1.5 : t * 1.3), 0); do { ls = montar(); t -= 1; } while (alt() > h - 230 && t > 20);
  g.fillStyle = '#d9c39a'; g.fillRect(0, 0, 1024, h); g.fillStyle = '#f7efdc'; g.fillRect(60, 60, 904, h - 120); let y = (h - alt()) / 2 + t * .6;
  for (const { k, x } of ls) { if (k === 'h') { y += t * .35; g.font = `600 ${t * .72}px ${TEXTO}`; g.fillStyle = '#a81f17'; g.fillText(x, 112, y); y += t * 1.15; } else { g.font = `${t}px ${TEXTO}`; g.fillStyle = '#241710'; g.fillText(x, 112, y); y += t * 1.3; } }
}); };
// placa de latão gravada com o nome da estante
export const texPlaca = (txt) => tela(1024, 192, (g) => {
  const d = g.createLinearGradient(0, 0, 1024, 192); [[0, '#a87a2c'], [.3, '#e6c274'], [.52, '#c99a45'], [.75, '#ecca80'], [1, '#a2742a']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, 1024, 192);
  g.strokeStyle = 'rgba(50,28,8,.75)'; g.lineWidth = 5; g.strokeRect(18, 18, 988, 156);
  for (const x of [50, 974]) { g.fillStyle = '#6b4a1a'; g.beginPath(); g.arc(x, 96, 11, 0, 7); g.fill(); g.strokeStyle = '#f3dca0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 7, 101); g.lineTo(x + 7, 91); g.stroke(); }
  g.textAlign = 'center'; g.font = `112px ${TITULO}`; g.fillStyle = 'rgba(255,240,200,.45)'; g.fillText(txt, 512, 134.5); g.fillStyle = '#0d0401'; g.fillText(txt, 512, 132);
});
export const texFicha = (txt) => tela(256, 96, (g) => { g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#241710'; g.textAlign = 'center'; g.font = `64px ${TITULO}`; g.fillText(txt, 128, 70); });
