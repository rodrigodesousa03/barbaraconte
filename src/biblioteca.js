import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as tx from './texturas.js';
import { Quadro } from './quadro.js';
import { folga } from './folga.js';
import { eixo, ponte, alvorada, santuario, museu, torre } from './brasilia.js';
import { montarMesa } from './mesa.js';
import { Livro, W, H } from './livro.js';
const { rnd, entre } = tx;

export const R = 8, N = 12, LARG = 2 * R * Math.tan(Math.PI / N);
const PRAT = [.95, 1.62, 2.72, 3.36, 4.0], ANDAR2 = 5.3;
// a ordem cresce para a direita de quem olha do centro do salão
// Vãos pares: seções. Vãos ímpares: seis janelas, uma a cada 60°, na ordem real (sentido horário) de quem está na Esplanada, ao lado da Catedral
// (-15,799; -47,876): Catedral e Congresso 70°, Alvorada 83°, Ponte JK 118°, Santuário Dom Bosco 265°, Torre de TV 298°, Museu Nacional 307°.
export const VAOS = { experiencia: 0, publicacoes: 10, formacao: 8, diplomas: 6, idiomas: 4, contato: 3, alvorada: 1, 'ponte-jk': 11, 'dom-bosco': 9, 'torre-de-tv': 7, 'museu-nacional': 5 };
export const matVao = (i, y = 0) => { const a = i * 2 * Math.PI / N; return new THREE.Matrix4().makeRotationY(a).setPosition(-Math.sin(a) * R, y, -Math.cos(a) * R); };

export async function construir(capitulos, leve) {
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#07080b'); cena.fog = new THREE.FogExp2('#120d0b', .012);
  const mad = tx.madeira();
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    madeira: S({ map: mad, roughness: .48 }), escura: S({ map: mad, color: '#6d5a50', roughness: .75 }),
    ouro: S({ color: '#d8a548', metalness: 1, roughness: .28 }), ferro: S({ color: '#1f3a48', metalness: .6, roughness: .45 }),
    pedra: S({ color: '#a9977d', roughness: .8 }), luz: new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.9, 1.6) }),
    luzSuave: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.1, .7) }),
    papel: S({ color: '#e6d9bd', roughness: .9 }), verde: S({ color: '#0f5a3c', roughness: .2, emissive: '#0c5a36', emissiveIntensity: .5, side: THREE.DoubleSide }),
  };
  const partes = {};
  const add = (mat, geo, m) => { let g = geo.index ? geo.toNonIndexed() : geo; if (m) { g = g === geo ? geo.clone() : g; g.applyMatrix4(m); } (partes[mat] ??= []).push(g); };
  const T = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
  // caixa com UV proporcional ao tamanho, para o veio da madeira não esticar
  const caixa = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, off = rnd(); const dim = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const [a, b] = dim[i >> 2]; let x = u.getX(i) * a, y = u.getY(i) * b; if (a > b) [x, y] = [y, x]; u.setXY(i, x * .8 + off, y * .4 + off); } return g; };
  const box = (mat, w, h, d, x, y, z, m) => { const t = T(x, y, z); add(mat, caixa(w, h, d), m ? m.clone().multiply(t) : t); };

  // painel com arco
  const arco = (alt, larg, mola, topo, prof) => {
    const s = new THREE.Shape([new THREE.Vector2(-LARG / 2 - .03, 0), new THREE.Vector2(LARG / 2 + .03, 0), new THREE.Vector2(LARG / 2 + .03, alt), new THREE.Vector2(-LARG / 2 - .03, alt)]);
    const f = new THREE.Path(); f.moveTo(-larg / 2, .0); f.lineTo(-larg / 2, mola); f.absellipse(0, mola, larg / 2, topo - mola, Math.PI, 0, true); f.lineTo(larg / 2, 0); f.lineTo(-larg / 2, 0); s.holes.push(f);
    const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 20 }); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .8, u.getY(i) * .4); return g;
  };
  const moldura = (larg, mola, topo, r) => { const p = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 - i / 24); p.push(new THREE.Vector3(Math.cos(a) * larg / 2, mola + Math.sin(a) * (topo - mola), 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 32, r, 6); };

  const livros = []; // {m, cor, v}
  const cores = ['#6e1a20', '#7d2a1f', '#17324a', '#1d4434', '#3e2744', '#5a3a20', '#8a5c2a', '#23262f', '#a8895a', '#39424f', '#702f3a', '#c7b48c'];
  const fileira = (base, x0, x1, y, hMin, hMax, fundo = -.12) => {
    let x = x0;
    while (x < x1 - .05) {
      if (rnd() < .035) { x += entre(.08, .22); continue; }
      const serie = rnd() < .16 ? 3 + (rnd() * 4 | 0) : 1, c = cores[rnd() * cores.length | 0], w = entre(.045, .115), h = entre(hMin, hMax), v = rnd() * 4 | 0, d = entre(.3, .4), z = fundo + entre(-.05, .02);
      for (let k = 0; k < serie && x + w < x1; k++) {
        const incl = serie === 1 && rnd() < .05 ? .09 : 0;
        const m = base.clone().multiply(T(x + w / 2 + incl * h / 2, y, z, 0, 0, incl)).multiply(new THREE.Matrix4().makeScale(w * .97, h, d));
        livros.push({ m, c, v }); x += w + incl * h;
      }
    }
  };

  const destaque = {}; let mesa, pendulo; // id do capítulo -> livros
  const LV = LARG - .62;
  const placa = (cap, b, y, z) => { box('ouro', 1.16, .235, .014, 0, y, z - .008, b);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .21), (() => { const t = tx.texPlaca(capitulos.find(c => c.id === cap).nav); t.anisotropy = 8; return S({ map: t, color: '#d9c7a4', metalness: .1, roughness: .55, emissive: '#fff', emissiveMap: t, emissiveIntensity: .05 }); })()); m.applyMatrix4(b.clone().multiply(T(0, y, z + .004))); cena.add(m); };
  // área clicável de cada vão do térreo; não é desenhada
  const vaos = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(LARG, 4.9), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.applyMatrix4(matVao(i).multiply(T(0, 2.45, .1))); m.updateMatrixWorld(); m.userData = { i, cap: Object.keys(VAOS).find(k => VAOS[k] === i) }; return m; });
  // janela em arco com cortinas; ocupa um vão do térreo no lugar da estante
  const janela = (b, pintar) => {
    const L = 3.2, z = -.24; add('madeira', arco(4.9, L, 3.1, 4.05, .12), b.clone().multiply(T(0, 0, z))); add('ouro', moldura(L, 3.1, 4.05, .022), b.clone().multiply(T(0, 0, z + .125)));
    box('madeira', LV, .7, .3, 0, .35, z, b); box('madeira', L + .1, .05, .34, 0, .725, z + .06, b); box('ouro', L + .1, .012, .012, 0, .725, z + .235, b);
    const vista = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.4), new THREE.MeshBasicMaterial({ map: pintar(), color: new THREE.Color(.8, .8, .8), fog: false })); vista.applyMatrix4(b.clone().multiply(T(0, 2.4, -.74))); cena.add(vista);
    for (const x of [-.8, .8]) box('madeira', .05, 1.5, .06, x, 3.25, z + .03, b); box('madeira', L, .1, .1, 0, 2.5, z + .05, b); box('ouro', L, .012, .012, 0, 2.455, z + .102, b); box('madeira', L, .05, .06, 0, 3.08, z + .03, b);
    const veludo = S({ color: '#7a1a1d', roughness: .85, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const c = new THREE.PlaneGeometry(.62, 3.3, 60, 30), p = c.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), u = p.getX(k) / .62 + .5, f = Math.min(1, Math.abs(y + .72) / 1.5), l = .3 + .7 * f * f; p.setXYZ(k, s * (1 - u * l) * .62, y, Math.sin(u * 40) * .035 * (.6 + .4 * f)); } c.computeVertexNormals(); const m = new THREE.Mesh(c, veludo); m.applyMatrix4(b.clone().multiply(T(s * 1.2, 2.38, -.06))); cena.add(m); box('ouro', .26, .035, .13, s * 1.72, 1.66, -.06, b); }
    box('ouro', 3.5, .03, .03, 0, 4.02, -.05, b);
  };
  const paisagens = { 1: [alvorada, 'Alvorada'], 11: [ponte, 'Ponte JK'], 9: [santuario, 'Dom Bosco'], 7: [torre, 'Torre de TV'], 5: [museu, 'Museu Nacional'] };
  for (let i = 0; i < N; i++) {
    const cap = Object.keys(VAOS).find(k => VAOS[k] === i);
    for (const andar of [0, 1]) {
      await folga();
      const b = matVao(i, andar ? ANDAR2 : 0), alt = andar ? 4.0 : 5, mola = andar ? 2.9 : 3.72, topo = andar ? 3.7 : 4.68;
      const p = arco(alt, LV, mola, topo, .16); add('madeira', p, b.clone().multiply(T(0, 0, -.08)));
      add('ouro', moldura(LV, mola, topo, .028), b.clone().multiply(T(0, 0, .09)));
      box('escura', LARG + .4, alt, .06, 0, alt / 2, -.78, b);
      for (const s of [-1, 1]) box('escura', .06, alt, .8, s * (LV / 2 + .03), alt / 2, -.42, b);
      const prats = andar ? [.12, .78, 1.42, 2.04, 2.66] : PRAT;
      if (paisagens[i] && !andar) { const [vista, nome] = paisagens[i]; janela(b, vista); await folga();
        const t = tx.texPlaca(nome), m = new THREE.Mesh(new THREE.PlaneGeometry(.86, .161), S({ map: t, color: '#d9c7a4', roughness: .55, emissive: '#fff', emissiveMap: t, emissiveIntensity: .08 })); m.applyMatrix4(b.clone().multiply(T(0, .56, -.074))); cena.add(m); box('ouro', .9, .19, .012, 0, .56, -.085, b); continue; }
      if (cap === 'contato' && !andar) { // atrás da mesa da bibliotecária: janela em arco com Brasília ao entardecer
        janela(b, eixo);
        { // placa pendurada no alto do arco por duas cordinhas; balança de leve
          const base = new THREE.Group(), p = pendulo = new THREE.Group(), corda = S({ color: '#c8a56a', roughness: .95 }), t = tx.texPlaca('Contato'); t.anisotropy = 8; base.applyMatrix4(b.clone().multiply(T(0, 4.62, 0))); base.add(p); cena.add(base);
          const m = (g, mat, x, y, w = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, w); p.add(o); return o; };
          const Y = -2.72; m(new THREE.BoxGeometry(1.06, .222, .018), M.ouro, 0, Y); m(new THREE.PlaneGeometry(1.02, .191), S({ map: t, color: '#d9c7a4', metalness: .1, roughness: .55, emissive: '#fff', emissiveMap: t, emissiveIntensity: .1 }), 0, Y, .0105);
          for (const s of [-1, 1]) { m(new THREE.CylinderGeometry(.0065, .0065, 2.6, 8), corda, s * .42, -1.3, .004); m(new THREE.TorusGeometry(.015, .0055, 8, 18), M.ouro, s * .42, Y + .122, .004); m(new THREE.SphereGeometry(.0125, 12, 8), corda, s * .42, Y + .142, .004); }
        }
        mesa = montarMesa(b, M, caixa); cena.add(mesa.raiz);
        continue;
      }
      if (cap === 'diplomas' && !andar) { // parede de quadros
        const par = new THREE.Mesh(new THREE.PlaneGeometry(LV, 3.7), S({ color: '#1f4a3c', roughness: .95 })); par.applyMatrix4(b.clone().multiply(T(0, 3.05, -.12))); cena.add(par);
        box('madeira', LV, 1.2, .1, 0, .6, -.13, b); box('madeira', LV, .06, .16, 0, 1.22, -.1, b); box('ouro', LV, .012, .012, 0, 1.2, -.015, b);
        for (let k = 0; k < 4; k++) { const x = (k - 1.5) * LV / 4; box('escura', LV / 4 - .1, .86, .02, x, .6, -.075, b); box('madeira', LV / 4 - .22, .74, .03, x, .6, -.065, b); }
        const D = [.76, .55], C = [.46, .34], lugar = [[0, 2.96, D], [-.88, 2.96, D], [.88, 2.96, D], [-.44, 2.29, D], [.44, 2.29, D], [-1.135, 2.4, C], [1.135, 2.4, C], [-.55, 1.72, C], [0, 1.72, C], [.55, 1.72, C]];
        destaque.diplomas = []; for (const [q, d] of capitulos.find(c => c.id === cap).livros.entries()) { await folga(); const [x, y, [w, h]] = lugar[q], L = new Quadro(d, w, h);
          L.casa = b.clone().multiply(T(x, y, -.09)); L.fora = new THREE.Vector3(0, 0, 1).transformDirection(b); L.g.applyMatrix4(L.casa); cena.add(L.g); destaque.diplomas.push(L); }
        placa(cap, b, 3.5, -.08); box('ouro', 2.1, .035, .06, 0, 3.7, -.03, b); box('luzSuave', 2.0, .012, .03, 0, 3.68, -.03, b); continue;
      }
      if (!andar) { // armário
        box('madeira', LV, .9, .66, 0, .45, -.42, b);
        for (let k = 0; k < 4; k++) { const x = (k - 1.5) * LV / 4; box('escura', LV / 4 - .1, .66, .02, x, .46, -.085, b); box('madeira', LV / 4 - .22, .54, .03, x, .46, -.075, b); add('ouro', new THREE.SphereGeometry(.022, 8, 6), b.clone().multiply(T(x + (k % 2 ? -1 : 1) * (LV / 8 - .08), .5, -.05))); }
      }
      for (const [k, y] of prats.entries()) {
        box('madeira', LV, .045, .68, 0, y - .022, -.4, b); box('ouro', LV, .012, .012, 0, y - .022, -.055, b);
        const especial = cap && !andar && k === 1;
        if (!especial) { fileira(b, -LV / 2 + .05, LV / 2 - .05, y, k === 1 && !andar ? .6 : .36, k === 1 && !andar ? .92 : .54); continue; }
        const lista = capitulos.find(c => c.id === cap).livros, E = 1.1, gap = .035;
        const esp = lista.map((_, q) => .155 + (q * 37 % 5) * .01), tot = esp.reduce((a, e) => a + e * E + gap, -gap); let x = -tot / 2;
        destaque[cap] = []; for (const [q, d] of lista.entries()) { await folga();
          const L = new Livro(d, esp[q], E); L.casa = b.clone().multiply(T(x, y + H * E / 2, -.03, 0, Math.PI / 2)); x += esp[q] * E + gap;
          L.fora = new THREE.Vector3(0, 0, 1).transformDirection(b); L.g.applyMatrix4(L.casa); L.g.scale.setScalar(E); cena.add(L.g); destaque[cap].push(L);
        }
        for (const s of [-1, 1]) { box('ouro', .03, .5, .4, s * (tot / 2 + .05), y + .25, -.25, b); box('ouro', .2, .02, .4, s * (tot / 2 + .15), y + .01, -.25, b); }
        fileira(b, -LV / 2 + .05, -tot / 2 - .28, y, .6, .9); fileira(b, tot / 2 + .28, LV / 2 - .05, y, .6, .9);
        box('ouro', 2.1, .035, .06, 0, y + 1.055, -.03, b); box('luzSuave', 2.0, .012, .03, 0, y + 1.036, -.03, b);
        placa(cap, b, y + 1.19, .015);
      }
    }
    // janelas altas
    const j = matVao(i, 9.6); add('madeira', arco(3.0, 2.7, 1.6, 2.65, .3), j.clone().multiply(T(0, 0, -.2))); add('ouro', moldura(2.7, 1.6, 2.65, .035), j.clone().multiply(T(0, 0, .11)));
    // colunas
    const a = (i + .5) * 2 * Math.PI / N, rc = R / Math.cos(Math.PI / N) - .02, c = new THREE.Matrix4().makeRotationY(a).setPosition(-Math.sin(a) * rc, 0, -Math.cos(a) * rc);
    const fuste = (h, r) => { const g = new THREE.CylinderGeometry(r * .88, r, h, 40); const q = g.attributes.position; for (let k = 0; k < q.count; k++) { const x = q.getX(k), z = q.getZ(k), t = Math.atan2(z, x), f = 1 - .07 * Math.abs(Math.sin(t * 10)); q.setX(k, x * f); q.setZ(k, z * f); } g.computeVertexNormals(); return g; };
    for (const [y0, h, r] of [[0, 5, .2], [ANDAR2, 4, .16], [9.6, 2.8, .13]]) {
      add('madeira', fuste(h - .7, r), c.clone().multiply(T(0, y0 + h / 2 + .05, 0))); box('madeira', r * 3, .4, r * 3, 0, y0 + .2, 0, c); add('ouro', new THREE.TorusGeometry(r * 1.05, .03, 6, 24), c.clone().multiply(T(0, y0 + .43, 0, Math.PI / 2)));
      const cap = new THREE.LatheGeometry([[.88, 0], [1.05, .05], [1, .1], [1.2, .2], [1.75, .3], [1.8, .34]].map(([x, y]) => new THREE.Vector2(x * r, y)), 20); add('ouro', cap, c.clone().multiply(T(0, y0 + h - .34, 0)));
    }
    // arandelas
    for (const y of [3.25, ANDAR2 + 2.35]) { const q = c.clone().multiply(T(0, y, .34)); add('luz', new THREE.SphereGeometry(.075, 14, 10), q); add('ouro', new THREE.ConeGeometry(.06, .22, 10), c.clone().multiply(T(0, y - .16, .34, Math.PI))); box('ouro', .025, .025, .2, 0, y - .2, .24, c); }
    // galeria e guarda-corpo
    const RG = R - 1.35, lg = 2 * RG * Math.tan(Math.PI / N), g = matVao(i);
    for (const [y, rr, h] of [[5.0, RG, .3], [9.3, R - .45, .3]]) {
      const li = 2 * rr * Math.tan(Math.PI / N), s = new THREE.Shape([new THREE.Vector2(-LARG / 2, 0), new THREE.Vector2(LARG / 2, 0), new THREE.Vector2(li / 2, R - rr), new THREE.Vector2(-li / 2, R - rr)]);
      add('madeira', new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), g.clone().multiply(T(0, y + h, 0, Math.PI / 2)));
      box('ouro', li, .03, .03, 0, y + .04, R - rr, g); box('ouro', li, .05, .04, 0, y + h - .02, R - rr, g);
    }
    box('madeira', lg + .02, .07, .13, 0, 6.28, R - RG - .06, g); box('ferro', lg, .03, .04, 0, 5.42, R - RG - .06, g);
    for (let k = 0; k < 9; k++) { const x = (k + .5) / 9 * lg - lg / 2; box('ferro', .022, .9, .022, x, 5.8, R - RG - .06, g); add('ferro', new THREE.TorusGeometry(.12, .012, 5, 18), g.clone().multiply(T(x, 5.88, R - RG - .06))); add('ouro', new THREE.SphereGeometry(.026, 8, 6), g.clone().multiply(T(x, 5.88, R - RG - .05))); }
    // mísulas sob a galeria
    const ms = new THREE.Shape(); ms.moveTo(0, 0); ms.lineTo(1.1, 0); ms.quadraticCurveTo(.25, -.15, 0, -.95); add('madeira', new THREE.ExtrudeGeometry(ms, { depth: .12, bevelEnabled: false }), c.clone().multiply(T(-.06, 5.0, .15, 0, -Math.PI / 2)));
    // nervuras da cúpula
    const pts = []; for (let k = 0; k <= 16; k++) { const f = k / 16 * 1.24; pts.push(new THREE.Vector3(0, 12.5 + Math.sin(f) * 4.2, -Math.cos(f) * (R + .1))); }
    add('ouro', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .07, 6), new THREE.Matrix4().makeRotationY(a));
  }
  // escada de biblioteca
  { const b = matVao(2).multiply(T(.7, 0, .55, -.17)); for (const s of [-1, 1]) box('madeira', .06, 4.2, .09, s * .28, 2.1, 0, b); for (let k = 0; k < 12; k++) box('madeira', .54, .04, .11, 0, .3 + k * .33, 0, b); }

  // mesa redonda, luminária, globo, pilhas
  const perfil = (p, s = 40) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), s);
  add('madeira', perfil([[0, .8], [1.3, .8], [1.34, .82], [1.34, .87], [1.3, .9], [0, .9]], 64)); add('ouro', new THREE.TorusGeometry(1.34, .012, 6, 80), T(0, .845, 0, Math.PI / 2));
  add('madeira', perfil([[.6, 0], [.62, .08], [.3, .16], [.16, .3], [.24, .45], [.15, .6], [.4, .8]]));
  const lum = T(-.78, .9, -.3, 0, .5); const L = (m) => lum.clone().multiply(m);
  add('ouro', perfil([[0, 0], [.13, 0], [.13, .02], [.03, .05], [.018, .1], [.018, .42], [0, .42]], 24), L(T(0, 0, 0)));
  { const g = new THREE.CylinderGeometry(.11, .11, .44, 24, 1, true, -Math.PI / 2, Math.PI); add('verde', g, L(T(0, .38, .03, -Math.PI / 2, 0, Math.PI / 2))); } 
  add('luz', new THREE.CylinderGeometry(.02, .02, .3, 8), L(T(0, .4, .03, 0, 0, Math.PI / 2)));
  const pilha = (x, z, n, r) => { let y = .9; for (let k = 0; k < n; k++) { const h = entre(.05, .09), m = T(x + entre(-.02, .02), y + h / 2, z, 0, r + entre(-.2, .2), Math.PI / 2); livros.push({ m: m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -.2, .15)).multiply(new THREE.Matrix4().makeScale(h, .4, .3)), c: cores[rnd() * 10 | 0], v: k % 4 }); y += h; } };
  pilha(-.15, -.75, 4, .4); pilha(.35, -.85, 3, -.2);
  const mapa = tx.tela(1024, 512, (g, w, h) => { g.fillStyle = '#2b5b6e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(240,215,150,.4)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(i * w / 24, 0); g.lineTo(i * w / 24, h); g.stroke(); } for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(0, i * h / 12); g.lineTo(w, i * h / 12); g.stroke(); }
    const terra = (p, c) => { g.fillStyle = c; g.strokeStyle = '#4b2f16'; g.lineWidth = 3; g.beginPath(); p.forEach(([lo, la], i) => g[i ? 'lineTo' : 'moveTo']((lo + 180) / 360 * w, (90 - la) / 180 * h)); g.closePath(); g.fill(); g.stroke(); };
    terra([[-80, 8], [-60, 11], [-50, 1], [-35, -6], [-39, -17], [-48, -28], [-57, -36], [-66, -45], [-70, -54], [-74, -45], [-71, -20], [-81, -5]], '#d9b26a');
    terra([[-165, 65], [-125, 70], [-85, 70], [-60, 55], [-70, 43], [-81, 28], [-97, 25], [-88, 16], [-80, 9], [-105, 20], [-120, 35], [-125, 50], [-150, 60]], '#c98d57');
    terra([[-10, 36], [-9, 43], [0, 49], [8, 58], [20, 70], [60, 70], [110, 75], [170, 68], [142, 55], [122, 40], [120, 25], [106, 10], [98, 10], [88, 22], [78, 8], [70, 22], [56, 26], [44, 13], [34, 30], [26, 38], [14, 40], [3, 42]], '#cfa062');
    terra([[-17, 15], [-6, 35], [11, 37], [32, 31], [43, 11], [51, 11], [40, -5], [38, -20], [26, -34], [18, -34], [12, -15], [9, 4], [-8, 5]], '#b9703f'); terra([[114, -22], [131, -12], [143, -12], [153, -27], [146, -39], [130, -32], [115, -34]], '#d9b26a'); });
  const globo = new THREE.Mesh(new THREE.SphereGeometry(.23, 48, 32), S({ map: mapa, roughness: .35 })); globo.position.set(.85, 1.27, -.32); globo.rotation.z = -.4; cena.add(globo);
  add('ouro', new THREE.TorusGeometry(.26, .012, 8, 48, Math.PI * 1.15), T(.85, 1.27, -.32, 0, 0, -Math.PI / 2 - .6)); add('ouro', perfil([[0, 0], [.14, 0], [.14, .02], [.03, .05], [.02, .12], [0, .12]], 24), T(.85, .9, -.32));

  // lustre
  const lustre = new THREE.Group(); const lp = { ouro: [], luz: [] };
  for (const [r, y, n] of [[1.7, 0, 20], [1.05, .75, 12]]) {
    lp.ouro.push(new THREE.TorusGeometry(r, .05, 8, 80).rotateX(Math.PI / 2).translate(0, y, 0).toNonIndexed(), new THREE.TorusGeometry(r, .02, 6, 80).rotateX(Math.PI / 2).translate(0, y + .16, 0).toNonIndexed());
    for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, x = Math.cos(a) * r, z = Math.sin(a) * r; lp.ouro.push(new THREE.CylinderGeometry(.045, .02, .16, 8).translate(x, y + .1, z).toNonIndexed()); lp.luz.push(new THREE.SphereGeometry(.062, 10, 8).scale(1, 1.5, 1).translate(x, y + .28, z).toNonIndexed()); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * Math.PI, c = new THREE.LineCurve3(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), new THREE.Vector3(0, 2.4, 0)); lp.ouro.push(new THREE.TubeGeometry(c, 1, .014, 5).toNonIndexed()); }
  }
  lp.ouro.push(new THREE.CylinderGeometry(.025, .025, 5.4, 6).translate(0, 5, 0).toNonIndexed(), new THREE.SphereGeometry(.17, 16, 12).translate(0, 2.4, 0).toNonIndexed());
  for (const k in lp) lustre.add(new THREE.Mesh(mergeGeometries(lp[k]), M[k])); lustre.position.y = 9.1; cena.add(lustre);

  for (const k in partes) { await folga(); const m = new THREE.Mesh(mergeGeometries(partes[k]), M[k]); m.receiveShadow = true; m.castShadow = !k.startsWith('luz'); cena.add(m); }

  // livros de fundo
  const frente = new THREE.CylinderGeometry(.5, .5, 1, 6, 1, true, -Math.PI / 2, Math.PI).toNonIndexed(); frente.scale(1, 1, .16).translate(0, .5, 0);
  const corpo = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); corpo.translate(0, .5, -.5); for (let i = 0; i < corpo.attributes.uv.count; i++) corpo.attributes.uv.setXY(i, .5, .02);
  const gl = mergeGeometries([frente, corpo]);
  for (let v = 0; v < 4; v++) {
    const t = tx.lombadas(v), it = livros.filter(l => l.v === v), im = new THREE.InstancedMesh(gl, S({ map: t.base, emissiveMap: t.ouro, emissive: '#ffffff', emissiveIntensity: .32, roughness: .6 }), it.length), c = new THREE.Color();
    it.forEach((l, i) => { im.setMatrixAt(i, l.m); im.setColorAt(i, c.set(l.c).offsetHSL(entre(-.015, .015), entre(-.08, .05), entre(-.03, .05))); }); im.receiveShadow = true; cena.add(im);
  }

  // piso, tapete, janelas, cúpula, vitral
  const chao = new THREE.Mesh(new THREE.CircleGeometry(R + .6, 72), S({ map: tx.piso(), roughness: .22, metalness: .05 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, .02, 72), [M.escura, S({ map: tx.tapete(), roughness: 1 }), M.escura]); tap.position.y = .012; tap.receiveShadow = true; cena.add(tap);
  const mj = new THREE.MeshBasicMaterial({ map: tx.janela(), color: new THREE.Color(1.5, 1.5, 1.7) }); for (let i = 0; i < N; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), mj); p.applyMatrix4(matVao(i, 11.05).multiply(T(0, 0, -.3))); cena.add(p); }
  const cg = new THREE.LatheGeometry(Array.from({ length: 25 }, (_, k) => { const f = k / 24 * 1.24; return new THREE.Vector2(Math.cos(f) * (R + .35), 12.5 + Math.sin(f) * 4.3); }), 72);
  const cupula = new THREE.Mesh(cg, S({ map: tx.ceu(), roughness: .7, side: THREE.DoubleSide, emissive: '#1c3a50', emissiveIntensity: .35 })); cena.add(cupula);
  const ro = Math.cos(1.24) * (R + .35), yo = 12.5 + Math.sin(1.24) * 4.3;
  const vit = new THREE.Mesh(new THREE.CircleGeometry(ro + .1, 64), new THREE.MeshBasicMaterial({ map: tx.vitral(), color: new THREE.Color(2, 2, 2) })); vit.rotation.x = Math.PI / 2; vit.position.y = yo - .02; cena.add(vit);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(ro, .16, 10, 72), M.ouro); aro.rotation.x = Math.PI / 2; aro.position.y = yo; cena.add(aro);


  // livro do prólogo sobre a mesa
  { const L = new Livro(capitulos[0].livros[0], .13, .9); L.casa = T(-.24, .905, .72, -Math.PI / 2, 0, .1); L.fora = new THREE.Vector3(0, 1, 0); L.g.applyMatrix4(L.casa); L.g.scale.setScalar(.9); cena.add(L.g); destaque.prologo = [L]; }

  // livros voadores
  const nv = leve ? 26 : 46, pag = new THREE.PlaneGeometry(.34, .46, 8, 1), asas = [];
  { const f = pag.attributes.position; for (let i = 0; i < f.count; i++) { const x = f.getX(i) + .17; f.setXYZ(i, x, f.getY(i), Math.sin(x / .34 * Math.PI) * .05); } pag.computeVertexNormals(); }
  const capa = new THREE.PlaneGeometry(.36, .5).translate(.18, 0, -.012);
  const mp = S({ color: '#f1e5c9', roughness: .9, side: THREE.DoubleSide, emissive: '#f1c98a', emissiveIntensity: .12 }), mc = S({ color: '#fff', roughness: .6, side: THREE.DoubleSide });
  for (const [g, m] of [[pag, mp], [capa, mc]]) for (const s of [0, 1]) { const im = new THREE.InstancedMesh(g, m, nv); im.frustumCulled = false; cena.add(im); asas.push({ im, s }); if (m === mc) for (let i = 0; i < nv; i++) im.setColorAt(i, new THREE.Color(cores[i * 5 % 11])); }
  const o = new THREE.Object3D(), q = new THREE.Matrix4(), dobra = new THREE.Matrix4();
  const voar = (t) => { for (let i = 0; i < nv; i++) {
    const f = ((i / nv + t * .006) % 1), a = f * Math.PI * 7 + i * .35, r = 2.4 + 1.9 * Math.sin(f * Math.PI) + Math.sin(i * 7.1) * .5, y = 3.7 + f * 10.5;
    o.position.set(Math.cos(a) * r, y + Math.sin(t * .8 + i) * .1, Math.sin(a) * r); o.rotation.set(-1.15 + Math.sin(t * .5 + i * 2) * .25, -a, Math.sin(t * .6 + i) * .25, 'YXZ'); o.scale.setScalar(Math.min(1, f * 9, (1 - f) * 7) * 1.15); o.updateMatrix();
    const ab = .5 + Math.sin(t * 2.1 + i * 1.7) * .32;
    for (const { im, s } of asas) { dobra.makeRotationY(s ? Math.PI + ab : -ab); if (s) dobra.multiply(new THREE.Matrix4().makeScale(1, 1, -1)); im.setMatrixAt(i, q.multiplyMatrices(o.matrix, dobra)); }
  } for (const { im } of asas) im.instanceMatrix.needsUpdate = true; };

  // feixe de luz e poeira
  const tempo = { value: 0 };
  const feixe = new THREE.Mesh(new THREE.CylinderGeometry(ro * .9, 3.9, yo - .3, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: tempo },
    vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform float t;varying vec2 u;varying vec3 n,v;void main(){float a=u.x*6.2832;float r=.55+.25*sin(a*9.+t*.13)+.2*sin(a*17.-t*.09);float e=pow(clamp(abs(dot(normalize(n+vec3(1e-5)),v)),0.,1.),1.6);gl_FragColor=vec4(vec3(1.,.86,.64)*r*e*pow(clamp(u.y,0.,1.),1.3)*.17,1.);}' })); feixe.position.y = yo / 2; cena.add(feixe);
  const np = leve ? 350 : 900, pos = new Float32Array(np * 3), al = new Float32Array(np); for (let i = 0; i < np; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 6.4; pos.set([Math.cos(a) * r, rnd() * 14, Math.sin(a) * r], i * 3); al[i] = rnd(); }
  const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pgeo.setAttribute('al', new THREE.BufferAttribute(al, 1));
  const po = new THREE.Points(pgeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: tempo, px: { value: 1 } },
    vertexShader: 'attribute float al;uniform float t,px;varying float o;void main(){vec3 p=position;p.y=mod(p.y+t*(.03+al*.05),14.);p.x+=sin(t*.2+al*40.)*.4;p.z+=cos(t*.17+al*70.)*.4;vec4 q=modelViewMatrix*vec4(p,1.);o=(.35+.65*sin(t*.7+al*90.))*smoothstep(.4,1.4,-q.z);gl_PointSize=px*(8.+al*16.)/max(.6,-q.z);gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.85,.6)*(1.-smoothstep(0.,.5,d))*max(o,0.)*.55,1.);}' })); po.frustumCulled = false; cena.add(po);
  // halos das arandelas
  const hp = []; for (let i = 0; i < N; i++) for (const y of [3.25, ANDAR2 + 2.35]) { const a = (i + .5) * 2 * Math.PI / N, r = R / Math.cos(Math.PI / N) - .4; hp.push(-Math.sin(a) * r, y, -Math.cos(a) * r); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); cena.add(new THREE.Points(hg, new THREE.PointsMaterial({ map: tx.brilho(), size: 1.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .4 })));

  // luzes
  cena.add(new THREE.HemisphereLight('#cfe0f0', '#3a1d10', .6));
  const sol = new THREE.SpotLight('#fff0da', 520, 30, .72, .75, 1.8); sol.position.set(1.2, 16.2, 1.6); sol.target.position.set(0, 0, -.6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 2; sol.shadow.camera.far = 22; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; cena.add(sol, sol.target);
  const pt = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); cena.add(l); return l; };
  pt('#ffc88a', 60, 15, 0, 9.3, 0); pt('#ffc488', 13, 9, 0, 3.6, 0);
  for (const a of [0, 1, 2, 3]) pt('#ffb070', 20, 8, Math.sin(a * Math.PI / 2 + .78) * 5.8, 3.3, Math.cos(a * Math.PI / 2 + .78) * 5.8);
  pt('#ffcf8a', 1.6, 2.4, -.72, 1.2, -.1);
  const guia = pt('#ffd09a', 0, 7, 0, 3, 0);
  return { cena, destaque, mesa, vaos, guia, lustre, globo, feixe, passo: (t) => { tempo.value = t; voar(t); lustre.rotation.y = t * .02; globo.rotation.y = t * .12; pendulo.rotation.z = Math.sin(t * 1.1) * .006 + Math.sin(t * .47) * .003; }, po };
}
