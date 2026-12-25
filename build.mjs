// Gera dist/index.html: um arquivo só, com 3D, fontes e texto embutidos. Abre com dois cliques ou em qualquer hospedagem.
import { build } from 'esbuild'; import { readFileSync as ler, writeFileSync, mkdirSync, cpSync } from 'node:fs'; import { curriculo } from './src/texto.js';
const f = (p) => 'data:font/woff2;base64,' + ler('node_modules/' + p).toString('base64');
const face = (n, p, w = 400) => `@font-face{font-family:"${n}";src:url(${f(p)}) format("woff2");font-weight:${w};font-display:swap}`;
const css = face('Gloock', '@fontsource/gloock/files/gloock-latin-400-normal.woff2') + face('Literata Variable', '@fontsource-variable/literata/files/literata-latin-wght-normal.woff2', '200 900') + ler('src/estilo.css', 'utf8');
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', loader: { '.jpg': 'dataurl' } })).outputFiles[0].text.replaceAll('</script', '<\\/script');
// Estante da abertura: só transform e opacity, para animar mesmo enquanto o navegador monta o 3D.
const cores = ['#7a1420', '#12324a', '#1d4a3a', '#b98a2e', '#4a2352', '#a34a26', '#d8c39a', '#2f5d6b']; let sem = 11; const r = () => (sem = sem * 16807 % 2147483647) / 2147483647;
const prateleira = (p) => { let x = 0, out = ''; for (let i = 0; x < 88; i++) { const w = 5 + r() * 4.5, a = 58 + r() * 34, d = .45 + p * .4 + i * .055, lado = i % 2 ? 1 : -1; out += `<i style="left:${(x + 2).toFixed(1)}%;width:${w.toFixed(1)}%;height:${a.toFixed(0)}%;background-color:${cores[r() * 8 | 0]};--x:${lado * (92 + r() * 14 | 0)}vw;--y:${-30 + r() * 62 | 0}vh;--r:${lado * (70 + r() * 150 | 0)}deg;animation-delay:${d.toFixed(2)}s,${(3.5 + i * .09 + p * .3).toFixed(2)}s"></i>`; x += w + .5; } return `<div class="pr" style="--d:${(.35 + p * .13).toFixed(2)}s">${out}<b></b></div>`; };
const estante = `<div class="est" aria-hidden="true"><u class="arco"></u><u class="col"></u><u class="col d"></u>${[2, 1, 0].map(prateleira).join('')}<u class="luz"></u></div>`;
let h = ler('src/index.html', 'utf8'); for (const [k, v] of [['/*CSS*/', css], ['<!--CV-->', curriculo()], ['<!--ESTANTE-->', estante], ['<!--ICONE-->', 'data:image/svg+xml;base64,' + ler('public/favicon.svg').toString('base64')], ['/*JS*/', js]]) h = h.replace(k, () => v);
mkdirSync('dist', { recursive: true }); cpSync('public', 'dist', { recursive: true });
// O cartão de compartilhamento exige endereço absoluto. O fluxo do GitHub Pages informa SITE_URL.
const site = (process.env.SITE_URL || '').replace(/\/$/, '');
h = h.replace('<!--SITE-->', () => /^https?:\/\/[^\s"<>]+$/.test(site) ? `<link rel="canonical" href="${site}/"><meta property="og:url" content="${site}/"><meta property="og:image" content="${site}/compartilhar.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : '');
 writeFileSync('dist/index.html', h); console.log('dist/index.html', (h.length / 1024 | 0) + ' KB');
