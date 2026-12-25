import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { capitulos, vistas } from './content.js';
import { construir, matVao, VAOS } from './biblioteca.js';
import { W, H } from './livro.js';
import { plim, FRENTE } from './mesa.js';
import { folga } from './folga.js';
import { carregarCapas } from './capas.js';
import { carregarLogos } from './logos.js';
import { carregarDiplomas, diplomas } from './diplomas.js';

const $ = (s) => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = matchMedia('(pointer: coarse)').matches;
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, mix = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;

// ---------- versão em texto (funciona mesmo sem 3D) ----------
const texto = $('#texto');
const abrirTexto = () => texto.showModal();
$('#ver-texto').onclick = abrirTexto; $('#fechar-texto').onclick = () => texto.close();
$('#copiar').onclick = async (ev) => { const b = ev.currentTarget; try { await navigator.clipboard.writeText($('#email').textContent); b.textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('#email')); b.textContent = 'Selecionado'; } setTimeout(() => b.textContent = 'Copiar', 1800); };

async function iniciar() {
  await Promise.all(['40px "Gloock"', '40px "Literata Variable"'].map(f => document.fonts.load(f, 'Bárbara'))).catch(() => {});
  await Promise.all([carregarCapas(), carregarLogos(), carregarDiplomas()]); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 80))); // deixa a abertura pintar antes do trabalho pesado
  const canvas = $('#cena');
  const rd = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  rd.debug.checkShaderErrors = false; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false;
  const bib = await construir(capitulos, toque), { cena, destaque } = bib;
  const cam = new THREE.PerspectiveCamera(50, 1, .05, 60); cena.add(cam);
  const luzLivro = new THREE.PointLight('#fff0d8', 0, 4, 1.6); luzLivro.position.set(-.5, .75, .1); cam.add(luzLivro);
  const veu = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: '#060405', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); veu.renderOrder = 50; veu.visible = false; cam.add(veu);
  bib.passo(0);
  // um ambiente vazio já deixa os materiais na forma final: cada programa é compilado uma única vez, em segundo plano
  const pm = new THREE.PMREMGenerator(rd), vazio = pm.fromScene(new THREE.Scene()); cena.environment = vazio.texture; cena.environmentIntensity = .7;
  const alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  // espera a placa de vídeo terminar o que já recebeu, sem bloquear a página
  const gl = rd.getContext(), assentar = async () => { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const t = performance.now(); do await folga(0); while (gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - t < 3000); gl.deleteSync(f); };
  const compilar = async (c, destino) => { await folga(0); rd.setRenderTarget(destino); const p = rd.compileAsync(c, cam); rd.setRenderTarget(null); await p; await folga(0); };
  await compilar(cena, alvo);
  { const ts = new Set(); cena.traverse(o => { for (const m of [o.material].flat()) if (m) for (const c of ['map', 'metalnessMap', 'roughnessMap', 'emissiveMap']) if (m[c]?.image) ts.add(m[c]); }); for (const t of ts) { rd.initTexture(t); await folga(4); } } await assentar();
  { // primeiro desenho de cada peça num alvo mínimo, algumas por quadro: envia a geometria e prepara a placa de vídeo sem engasgar
    const os = [], vistos = new Set(); cena.traverse(o => { if (o.isMesh || o.isPoints) { os.push([o, o.layers.mask, o.frustumCulled]); o.layers.set(5); o.frustumCulled = false; } });
    const tipo = ({ material: m, isInstancedMesh: i, isPoints: p }) => [m.type, !!m.map, !!m.emissiveMap, !!m.metalnessMap, m.transparent, m.side, !!i, !!p, m.vertexColors].join();
    for (const [o, m] of os) { const t = tipo(o), novo = !vistos.has(t); vistos.add(t); o.layers.mask = m; rd.setRenderTarget(alvo); rd.render(cena, cam); rd.setRenderTarget(null); o.layers.set(5); await (novo ? assentar() : folga(5)); }
    for (const [o, m, f] of os) { o.layers.mask = m; o.frustumCulled = f; } await assentar();
    rd.shadowMap.needsUpdate = true; rd.setRenderTarget(alvo); rd.render(cena, cam); rd.setRenderTarget(null); await folga(0); }
  { const e = pm.fromScene(cena, .03, .1, 60, { position: new THREE.Vector3(0, 3.2, 3) }); cena.environment = e.texture; vazio.dispose(); pm.dispose(); await folga(0); }

  const cp = new EffectComposer(rd, alvo); cp.addPass(new RenderPass(cena, cam));
  // um único pixel inválido (NaN/Inf) viraria um bloco preto depois do bloom: troca pelos vizinhos válidos antes disso
  const limpar = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 u;bool ok(vec3 c){return !any(isnan(c))&&!any(isinf(c))&&all(greaterThanEqual(c,vec3(0.)));}void main(){vec3 c=texture2D(tDiffuse,u).rgb;if(!ok(c)){vec2 p=2./vec2(textureSize(tDiffuse,0));vec3 a=texture2D(tDiffuse,u+vec2(p.x,0.)).rgb,b=texture2D(tDiffuse,u-vec2(p.x,0.)).rgb,d=texture2D(tDiffuse,u+vec2(0.,p.y)).rgb;c=ok(a)?a:ok(b)?b:ok(d)?d:vec3(0.);}gl_FragColor=vec4(min(c,vec3(40.)),1.);}' }); cp.addPass(limpar);
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .55, 1.1); cp.addPass(bloom); cp.addPass(new OutputPass());
  const fim = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, f: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D tDiffuse;uniform float t,f;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t)*43758.5);}void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 q=u-.5;c*=mix(1.,1.-smoothstep(.3,.95,length(q)),.6*f);c+=(h(gl_FragCoord.xy)-.5)*.022*f;gl_FragColor=vec4(c,1.);}' }); cp.addPass(fim);
  { const post = (ms) => { const c = new THREE.Scene(), g = new THREE.PlaneGeometry(2, 2); for (const m of ms) if (m) c.add(new THREE.Mesh(g, m)); return c; };
    await compilar(post([limpar.material, bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial]), alvo); await compilar(post([fim.material]), null); }

  // ---------- poses ----------
  let vw = 1, vh = 1, retrato = false, dpr = Math.min(devicePixelRatio, toque ? 1.75 : 2), fraco = false; const dprBase = dpr;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const pose = (id) => {
    if (id === 'inicio') return retrato ? { p: V(0, 6.7, 6.9), a: V(0, 5.6, -4), fov: 72 } : { p: V(0, 6.95, 6.6), a: V(0, 5.5, -4), fov: 62 };
    if (id === 'prologo') return retrato ? { p: V(.25, 2.9, 2.9), a: V(.05, 1.0, .1), fov: 56 } : { p: V(.15, 2.25, 2.5), a: V(.05, 1.0, .05), fov: 46 };
    if (id === 'diplomas') { const m = matVao(VAOS[id]), d = retrato ? clamp(2.85 / (2 * Math.tan(28 * Math.PI / 180) * vw / vh), 3.6, 5.8) : 3.45; return { p: V(retrato ? 0 : -.35, 2.5, d).applyMatrix4(m), a: V(0, retrato ? 2.35 : 2.42, 0).applyMatrix4(m), fov: retrato ? 56 : 46 }; }
    if (ehVista(id)) { const m = matVao(VAOS[id]); return { p: V(retrato ? 0 : -.3, 2.15, retrato ? clamp(2.7 / (2 * Math.tan(28 * Math.PI / 180) * vw / vh), 3.4, 5.4) : 3.1).applyMatrix4(m), a: V(0, 2.15, 0).applyMatrix4(m), fov: retrato ? 56 : 46 }; }
    if (id === 'contato') { const m = matVao(VAOS[id]), d = FRENTE + (retrato ? clamp(2.3 / (2 * Math.tan(28 * Math.PI / 180) * vw / vh), 3, 5) : 2.45); return { p: V(retrato ? .13 : -.2, retrato ? 2.0 : 1.82, d).applyMatrix4(m), a: V(.13, retrato ? 1.3 : 1.12, FRENTE).applyMatrix4(m), fov: retrato ? 56 : 46 }; }
    const m = matVao(VAOS[id]), larg = 2;
    const fov = retrato ? 56 : 46, asp = vw / vh, d = retrato ? clamp(larg / (2 * Math.tan(fov * Math.PI / 360) * asp), 2.9, 5) : 3.15;
    return { p: V(-.35, 2.2, d).applyMatrix4(m), a: V(0, 2.12, 0).applyMatrix4(m), fov };
  };
  const cil = (v) => ({ r: Math.hypot(v.x, v.z), a: Math.atan2(v.x, v.z), y: v.y });
  const giro = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  const misturar = (A, B, t) => { const x = cil(A), y = cil(B); if (x.r < .4) x.a = y.a; if (y.r < .4) y.a = x.a; const a = giro(x.a, y.a, t), r = mix(x.r, y.r, t); return V(Math.sin(a) * r, mix(x.y, y.y, t), Math.cos(a) * r); };
  const atual = { p: V(0, 13.6, 1.2), a: V(0, 3, -.6), fov: 74 };
  let viagem = null, cap = 'inicio', olhar = { x: 0, y: 0, tx: 0, ty: 0 }, mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const ordem = ['inicio', ...capitulos.map(c => c.id), ...vistas.map(c => c.id)], ehVista = (id) => vistas.some(v => v.id === id);
  const partir = (id, dur) => { const b = pose(id); if (calmo) dur = 0; viagem = { a: { p: atual.p.clone(), a: atual.a.clone(), fov: atual.fov }, b, t: 0, dur }; if (!dur) { Object.assign(atual, { p: b.p, a: b.a, fov: b.fov }); viagem = null; } };

  // ---------- interface ----------
  const painel = $('#painel'), rotulo = $('#rotulo');
  const nav = $('#nav'); nav.innerHTML = capitulos.map(c => `<a href="#${c.id}" id="nav-${c.id}">${c.nav}</a>`).join('');
  let sobre = null, livro = null, vizinha = null, peca = null; const nome = (id) => [...capitulos, ...vistas].find(c => c.id === id)?.nav ?? 'Início';
  function ir(id, dur = 2.5) {
    if (!ordem.includes(id)) id = 'inicio';
    if (livro) guardar();
    cap = id; document.body.dataset.cap = id; olhar.tx = olhar.ty = 0; sobre = null;
    for (const a of nav.children) a.toggleAttribute('aria-current', a.id === 'nav-' + id);
    document.getElementById('nav-' + id)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
    for (const [b, d] of [[$('#v-ant'), -1], [$('#v-prox'), 1]]) { const v = ordem[ordem.indexOf(id) + d]; b.hidden = !v || id === 'inicio'; if (v) { b.lastElementChild.textContent = nome(v); b.setAttribute('aria-label', 'Ir para ' + nome(v)); b.onclick = () => ir(v); } }
    vizinha = peca = null; $('#aviso').hidden = true;
    if (ehVista(id)) { const v = vistas.find(x => x.id === id); $('#p-titulo').textContent = v.titulo; $('#p-texto').textContent = v.texto; $('#p-lista').replaceChildren(); }
    const c = capitulos.find(x => x.id === id);
    if (c && id !== 'contato') {
      $('#p-titulo').textContent = c.titulo; $('#p-texto').textContent = c.texto;
      const lista = $('#p-lista'); lista.replaceChildren(...c.livros.map((l, i) => {
        const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('strong'), q = document.createElement('span');
        const u = id === 'prologo'; s.textContent = u ? 'Abrir o livro' : ['experiencia', 'diplomas'].includes(id) ? l.lombada : l.titulo; q.textContent = u ? '' : id === 'experiencia' ? `${l.titulo}, ${l.periodo.replace('Desde', 'desde')}` : id === 'diplomas' ? `${l.curto}, ${l.periodo}` : l.periodo;
        b.append(s, q); if (u) b.className = 'cta'; const L = destaque[id][i];
        b.onpointerenter = b.onfocus = () => sobre = L; b.onpointerleave = b.onblur = () => { if (sobre === L) sobre = null; }; b.onclick = () => pegar(L); li.append(b); return li;
      })); painel.scrollTop = 0; lista.scrollLeft = 0;
    }
    const h = id === 'inicio' ? '' : '#' + id; if (location.hash !== h) try { history.replaceState(null, '', h || location.pathname + location.search); } catch { /* arquivo local */ }
    // os diplomas têm letra miúda: mais resolução ali, se o aparelho estiver dando conta
    const alvo = id === 'diplomas' ? Math.min(devicePixelRatio, toque ? 2.5 : 2) : dprBase; if (!fraco && alvo !== dpr) { dpr = alvo; tela3d(); }
    partir(id, dur); dicas();
  }
  // teclado: setas laterais trocam de estante ou de página; verticais escolhem o livro; Enter abre; G ou Esc guarda; 1 a 7 vão direto
  const dicas = () => { const t = livro?.quadro ? [['← →', 'quadros'], ['Enter', 'virar'], ['G', 'guardar']] : livro ? [['← →', 'páginas'], ['G', 'guardar']] : ehVista(cap) ? [['← →', 'janelas'], ['Esc', 'salão']] : cap === 'inicio' ? [['Enter', 'entrar'], ['1 a 7', 'seções']] : cap === 'contato' ? [['↑ ↓', 'links'], ['Enter', 'tocar o sino']] : cap === 'prologo' ? [['Enter', 'abrir o livro'], ['← →', 'estantes']] : [['← →', 'estantes'], ['↑ ↓', cap === 'diplomas' ? 'quadros' : 'livros'], ['Enter', 'abrir']];
    $('#dicas').replaceChildren(...t.map(([k, n]) => { const s = document.createElement('span'), b = document.createElement('kbd'); b.textContent = k; s.append(b, ' ' + n); return s; })); };
  nav.onclick = (e) => { const a = e.target.closest('a'); if (a) { e.preventDefault(); ir(a.hash.slice(1)); } };
  $('#marca').onclick = (e) => { e.preventDefault(); ir('inicio'); }; $('#entrar').onclick = () => ir('prologo');
  addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'inicio'; if (h !== cap) ir(h); });

  // ---------- livro na mão ----------
  // fase: 'vindo' (voa e abre) ou 'indo' (fecha e volta)
  let voo = 0, abre = 0, pausa = 0, lado = 0, ladoS = 0, foco0 = null; const indo = new Set();
  const temLado = () => retrato;
  function pegar(L) {
    if (livro || indo.has(L)) return; foco0 = document.activeElement; livro = L; voo = L.voo ?? 0; abre = 0; pausa = L.dado.brochura ? 1.1 : .25; lado = ladoS = 0; L.preparar(); document.body.classList.add('lendo'); dicas(); $('#leitor').inert = false; $('#l-virar').hidden = !L.quadro; $('#l-lupa').hidden = !L.real; $('#l-prox').textContent = L.quadro ? 'Próximo' : 'Próxima'; $(L.quadro ? '#l-virar' : '#l-fechar').focus({ preventScroll: true }); atualizar();
  }
  function guardar() { if (!livro) return; const L = livro; L.voo = voo; L.abre = abre; indo.add(L); livro = null; document.body.classList.remove('lendo'); $('#leitor').inert = true; foco0?.isConnected && foco0.focus({ preventScroll: true }); sobre = null; if (document.activeElement?.closest?.('#p-lista')) document.activeElement.onfocus?.(); dicas(); }
  function atualizar() {
    const L = livro; if (!L) return;
    if (L.quadro) { const ls = destaque.diplomas; $('#l-pag').textContent = `${ls.indexOf(L) + 1} de ${ls.length}`; $('#l-ant').disabled = $('#l-prox').disabled = false; $('#l-link').hidden = true; $('#l-virar').textContent = L.lado ? 'Ver a frente' : 'Ver o verso';
      $('#l-voz').textContent = L.lado ? L.dado.blocos.map(b => b[1].replaceAll('*', '')).join('. ') : `${L.dado.titulo}, ${L.dado.sub}, ${L.dado.periodo}`; return; }
    const par = L.vira ? L.vira.alvo : L.par, tot = L.pg.total, i = par * 2 + (temLado() ? lado : 0);
    $('#l-pag').textContent = temLado() ? `${i + 1} de ${tot}` : `Páginas ${i + 1} e ${i + 2} de ${tot}`;
    $('#l-ant').disabled = i === 0; $('#l-prox').disabled = temLado() ? i === tot - 1 : i + 2 >= tot;
    const lk = $('#l-link'); lk.hidden = !L.dado.link; if (L.dado.link) lk.href = L.dado.link;
    $('#l-voz').textContent = `${L.dado.titulo}, ${L.dado.sub}. O texto completo está em “Versão em texto”.`;
  }
  const virarQuadro = () => { if (!livro?.quadro || voo < .5) return; livro.lado = 1 - livro.lado; if (calmo) livro.giro = livro.lado; atualizar(); };
  function vizinho(d) { const ls = destaque.diplomas, j = (ls.indexOf(livro) + d + ls.length) % ls.length, f = document.activeElement; if (voo < .5 || indo.has(ls[j])) return; guardar(); pegar(ls[j]); foco0 = $('#p-lista').children[j]?.firstChild; if (f?.closest?.('#leitor')) f.focus({ preventScroll: true }); }
  $('#l-virar').onclick = virarQuadro;
  // diploma ampliado: a imagem inteira, fora do 3D; toque ou clique aproxima no ponto escolhido
  const lupa = $('#lupa'), rolo = $('#lupa-rolo'), foto = $('#lupa-img');
  $('#l-lupa').onclick = () => { if (!livro?.real) return; const d = livro.dado; foto.src = diplomas[d.id].src; foto.alt = `Diploma: ${d.titulo}, ${d.sub}, ${d.periodo}. Dados pessoais e assinaturas desfocados.`; lupa.classList.remove('perto'); lupa.showModal(); rolo.scrollTop = 0; rolo.scrollLeft = (rolo.scrollWidth - rolo.clientWidth) / 2; };
  foto.onclick = (e) => { const q = foto.getBoundingClientRect(), x = (e.clientX - q.left) / q.width, y = (e.clientY - q.top) / q.height; lupa.classList.toggle('perto'); rolo.scrollLeft = x * foto.offsetWidth - rolo.clientWidth / 2; rolo.scrollTop = y * foto.offsetHeight - rolo.clientHeight / 2; };
  $('#lupa-fechar').onclick = () => lupa.close(); rolo.onclick = (e) => { if (e.target === rolo) lupa.close(); };
  function folhear(d) {
    if (livro?.quadro) return vizinho(d);
    const L = livro; if (!L || L.vira || abre < .9) return;
    if (temLado() && ((d > 0 && !lado) || (d < 0 && lado))) lado = d > 0 ? 1 : 0;
    else if (L.virar(d, calmo)) lado = d > 0 ? 0 : 1;
    atualizar();
  }
  $('#l-ant').onclick = () => folhear(-1); $('#l-prox').onclick = () => folhear(1); $('#l-fechar').onclick = guardar;
  const p1 = V(), p2 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qi = new THREE.Quaternion(), s0 = V(), ei = new THREE.Euler();
  function posicionar(L, f, a, dt) {
    if (L.quadro) {
      L.casa.decompose(p1, q1, s0); const ev = ease(clamp((f - .12) / .88, 0, 1)), tan = Math.tan(cam.fov * Math.PI / 360), d = Math.max(L.h / (2 * tan * .74), L.w / (2 * tan * vw / vh * .92)), mole = 1 - L.giro * .6;
      p1.addScaledVector(L.fora, L.puxa * .07 + ease(clamp(f / .3, 0, 1)) * .4); p2.set(0, 2 * tan * d * .04, -d); cam.localToWorld(p2);
      L.passo(dt, mouse.sx); ei.set(mouse.sy * .16 * mole, mouse.sx * .26 * mole + L.giro * Math.PI + (calmo ? 0 : (1 - ev) * Math.sin(ev * Math.PI) * .9), 0); q2.copy(cam.quaternion).multiply(qi.setFromEuler(ei));
      L.g.position.lerpVectors(p1, p2, ev); L.g.quaternion.slerpQuaternions(q1, q2, ev); L.luz(ev); return d;
    }
    L.casa.decompose(p1, q1, s0);
    const sair = clamp(f / .34, 0, 1), vir = clamp((f - .2) / .8, 0, 1), es = ease(sair), ev = ease(vir);
    p1.addScaledVector(L.fora, L.puxa * .16 + es * (L.dado.id === 'resumo' ? .3 : .75));
    const tan = Math.tan(cam.fov * Math.PI / 360), asp = vw / vh, ea = ease(clamp(a, 0, 1));
    const larg = temLado() ? W * 1.03 : W * 2.2, d = Math.max(H / (2 * tan * .8), larg / (2 * tan * asp)) + (1 - ea) * .25;
    const cx = temLado() ? mix(-W / 2, mix(W / 2, -W / 2, ladoS), ea) : mix(-W / 2, 0, ea);
    p2.set(cx + mouse.sx * .012, 2 * tan * d * .035, -d - L.T); cam.localToWorld(p2);
    ei.set(-.1 * (1 - ea) - mouse.sy * .035, (1 - ea) * .45 + mouse.sx * .05, 0); q2.copy(cam.quaternion).multiply(qi.setFromEuler(ei));
    L.g.position.lerpVectors(p1, p2, ev); L.g.quaternion.slerpQuaternions(q1, q2, ev); L.g.scale.setScalar(mix(L.escala, 1, ev)); L.abrir(ea); L.passo(dt);
    return d;
  }

  // ---------- entrada ----------
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(); let baixo = null, roda = 0;
  const acerto = (e) => { pt.set(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2); raio.setFromCamera(pt, cam); return raio; };
  const naEstante = (e) => { const ls = destaque[cap]; if (!Array.isArray(ls) || viagem) return null; return acerto(e).intersectObjects(ls.map(l => l.alvo), false)[0]?.object.userData.livro ?? null; };
  // peças da mesa: animam e acionam o link ou botão correspondente da ficha
  const pecaEm = (e) => cap !== 'contato' || viagem ? null : acerto(e).intersectObjects(bib.mesa.alvos, false)[0]?.object.userData.peca ?? null;
  let fimAviso; const avisar = (t) => { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(fimAviso); fimAviso = setTimeout(() => a.hidden = true, 5000); };
  const usar = (p) => { if (p.alvo) return $(p.alvo).click(); bib.mesa.acionar(p); plim(); avisar('Plim! Bárbara atende por e-mail: use o telefone para escrever ou o carimbo para copiar o endereço.'); };
  for (const p of bib.mesa.pecas) if (p.alvo) { const el = $(p.alvo); el.addEventListener('click', () => { bib.mesa.acionar(p); if (p.id === 'telefone') avisar('Abrindo uma mensagem para Bárbara no seu e-mail.'); if (p.id === 'carimbo') setTimeout(() => $('#copiar').textContent === 'Copiado' && avisar('E-mail copiado.'), 350); });
    for (const [a, s] of [['pointerenter', 'pointerleave'], ['focus', 'blur']]) { el.addEventListener(a, () => peca = p); el.addEventListener(s, () => { if (peca === p) peca = null; }); } }
  // estante clicada: vai direto a ela; nos vãos sem seção, segue para o lado do clique
  const vaoEm = (e) => {
    if (livro || (viagem && cap !== 'inicio')) return null; const u = acerto(e).intersectObjects(bib.vaos, false)[0]?.object.userData; if (!u) return null;
    if (u.cap) return u.cap === cap ? null : u.cap;
    if (VAOS[cap] === undefined) return null; const n = bib.vaos.length, d = (VAOS[cap] - u.i + n) % n, id = ordem[ordem.indexOf(cap) + (d <= n / 2 ? 1 : -1)]; return VAOS[id] === undefined ? null : id;
  };
  canvas.onpointerdown = (e) => { baixo = { x: e.clientX, y: e.clientY, ox: olhar.tx, oy: olhar.ty, t: e.timeStamp, mov: false }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => {
    if (baixo) { const dx = e.clientX - baixo.x, dy = e.clientY - baixo.y; if (Math.hypot(dx, dy) > 8) baixo.mov = true; if (baixo.mov && !livro) { olhar.tx = clamp(baixo.ox + dx / vw * 1.5, -1.3, 1.3); olhar.ty = clamp(baixo.oy + dy / vh * 1.1, -.5, .75); } }
    if (e.pointerType === 'mouse') { sobre = livro || baixo?.mov ? null : naEstante(e); peca = livro || baixo?.mov ? null : pecaEm(e); vizinha = sobre || peca || baixo?.mov ? null : vaoEm(e); rotulo.style.transform = `translate(${Math.min(e.clientX + 18, vw - 280)}px,${e.clientY + 18}px)`; canvas.style.cursor = sobre || peca || vizinha ? 'pointer' : baixo?.mov ? 'grabbing' : livro ? 'pointer' : 'grab'; }
  };
  canvas.onpointerup = (e) => {
    const b = baixo; baixo = null; if (!b) return; const dx = e.clientX - b.x;
    if (livro?.quadro && !b.mov) { if (voo > .5) acerto(e).intersectObject(livro.alvo, false).length ? virarQuadro() : guardar(); return; }
    if (livro) { if (b.mov) { if (Math.abs(dx) > 40) folhear(dx < 0 ? 1 : -1); return; } if (abre < .9) return;
      const larg = temLado() ? 1 : clamp(vh * .8 * 1.45 / vw, 0, .92), x = e.clientX / vw - .5; Math.abs(x) > larg / 2 ? guardar() : folhear(x > 0 ? 1 : -1); return; }
    if (e.pointerType === 'touch' && deslize(dx, e.clientY - b.y, e.timeStamp - b.t)) return;
    if (!b.mov) { const L = naEstante(e); if (L) return pegar(L); const q = pecaEm(e); if (q) return usar(q); const v = vaoEm(e); if (v) ir(v); }
  };
  canvas.onpointercancel = () => baixo = null; canvas.onpointerleave = () => { if (!baixo) sobre = vizinha = peca = null; };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / vw * 2 - 1; mouse.y = e.clientY / vh * 2 - 1; } });
  const passoCap = (d) => { const i = clamp(ordem.indexOf(cap) + d, 0, ordem.length - 1); if (ordem[i] !== cap) ir(ordem[i]); };
  // no toque, um deslize rápido para o lado troca de seção; arrastar devagar continua girando a vista
  function deslize(dx, dy, ms) { if (!retrato || livro || ms > 450 || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.6) return false; passoCap(dx < 0 ? 1 : -1); return true; }
  for (const el of [painel, $('#ficha'), $('#hero')]) { let t0 = null;
    el.addEventListener('touchstart', (e) => { t0 = e.touches.length > 1 || e.target.closest('#p-lista') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp }; }, { passive: true });
    el.addEventListener('touchend', (e) => { if (!t0) return; const f = e.changedTouches[0]; deslize(f.clientX - t0.x, f.clientY - t0.y, e.timeStamp - t0.t); t0 = null; }, { passive: true }); }
  addEventListener('wheel', (e) => { if (texto.open || lupa.open || e.target.closest?.('#painel') && painel.scrollHeight > painel.clientHeight + 2) return; const n = performance.now(); if (n < roda || Math.abs(e.deltaY) < 12) return; roda = n + (livro ? 1000 : 1300); livro ? folhear(Math.sign(e.deltaY)) : passoCap(Math.sign(e.deltaY)); }, { passive: true });
  const escolher = (d) => { const bs = [...document.querySelectorAll(cap === 'contato' ? '#ficha a, #ficha button' : '#p-lista button')], i = bs.indexOf(document.activeElement); if (bs.length) bs[i < 0 ? (d > 0 ? 0 : bs.length - 1) : (i + d + bs.length) % bs.length].focus(); };
  addEventListener('keydown', (e) => {
    if (texto.open || lupa.open || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; document.body.classList.add('teclado');
    const lado = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[k], vert = { ArrowDown: 1, ArrowUp: -1 }[k];
    if (lado) { e.preventDefault(); livro ? folhear(lado) : passoCap(lado); }
    else if (vert) { e.preventDefault(); livro ? folhear(vert) : cap === 'inicio' ? passoCap(vert) : escolher(vert); }
    else if (/^g$/i.test(k)) { if (livro) guardar(); }
    else if (k === 'Escape') { if (livro) guardar(); else if (cap !== 'inicio') ir('inicio'); }
    else if (k === 'Home' && !livro) { e.preventDefault(); ir('inicio'); }
    else if (/^[1-7]$/.test(k)) ir(ordem[+k]);
    else if (k === 'Enter' && livro?.quadro && document.activeElement === document.body) virarQuadro();
    else if (k === 'Enter' && !livro && document.activeElement === document.body) { if (cap === 'inicio') ir('prologo'); else if (cap === 'prologo') { e.preventDefault(); pegar(destaque.prologo[0]); } else if (cap === 'contato') usar(bib.mesa.pecas.find(p => p.id === 'sino')); }
  });
  addEventListener('pointerdown', () => document.body.classList.remove('teclado'));

  // ---------- tamanho ----------
  const tela3d = () => { rd.setPixelRatio(dpr); rd.setSize(vw, vh, false); cp.setPixelRatio(dpr); cp.setSize(vw, vh); bib.po.material.uniforms.px.value = dpr * vh / 900; };
  const medir = () => {
    vw = innerWidth; vh = innerHeight; const r = retrato; retrato = vw / vh < .95; cam.aspect = vw / vh;
    tela3d();
    if (r !== retrato) lado = ladoS = 0; if (viagem) viagem.b = pose(cap); else Object.assign(atual, pose(cap)); atualizar();
  };
  const primeira = location.hash.slice(1); medir(); addEventListener('resize', medir);
  if (calmo) Object.assign(atual, pose('inicio')); else Object.assign(atual, { p: V(0, 13.6, 1.2), a: V(0, 3, -.6), fov: 74 });

  // ---------- quadro ----------
  const desl = { x: 0, y: 0 }, dir = V(), eul = new THREE.Euler(0, 0, 0, 'YXZ'); let ant = performance.now(), T = 0, lentos = 0, quadros = 0;
  const k = (v) => calmo ? 1 : 1 - Math.exp(-v * dtG); let dtG = .016;
  function quadro(agora) {
    const bruto = (agora - ant) / 1000; ant = agora; const dt = dtG = Math.min(.05, Math.max(.001, bruto)); if (!calmo) T += dt;
    if (viagem) { viagem.t += dt / viagem.dur; const e = ease(Math.min(1, viagem.t)); atual.p = misturar(viagem.a.p, viagem.b.p, e); atual.a = misturar(viagem.a.a, viagem.b.a, e); atual.fov = mix(viagem.a.fov, viagem.b.fov, e); if (viagem.t >= 1) { viagem = null; } }
    if (!calmo) { mouse.sx = mix(mouse.sx, mouse.x, k(4)); mouse.sy = mix(mouse.sy, mouse.y, k(4)); }
    olhar.x = mix(olhar.x, olhar.tx, k(7)); olhar.y = mix(olhar.y, olhar.ty, k(7));
    cam.position.copy(atual.p); cam.lookAt(atual.a); eul.setFromQuaternion(cam.quaternion, 'YXZ'); const amp = livro ? .2 : 1;
    eul.y += olhar.x - mouse.sx * .045 * amp; eul.x = clamp(eul.x + olhar.y - mouse.sy * .03 * amp, -1.5, 1.5); cam.quaternion.setFromEuler(eul); cam.fov = atual.fov;
    // desloca o ponto de fuga para o assunto não ficar atrás do painel
    const fx = livro || retrato ? 0 : cap === 'inicio' ? 0 : -.15, fy = livro || !retrato ? 0 : cap === 'inicio' ? 0 : .19; desl.x = mix(desl.x, fx, k(3)); desl.y = mix(desl.y, fy, k(3));
    cam.setViewOffset(vw, vh, desl.x * vw, desl.y * vh, vw, vh); cam.updateMatrixWorld();
    // luz que acompanha o capítulo
    dir.copy(atual.a).sub(atual.p).multiplyScalar(.35).add(atual.p); bib.guia.position.set(dir.x, dir.y + .3, dir.z); bib.guia.intensity = mix(bib.guia.intensity, livro || cap === 'inicio' ? 0 : cap === 'prologo' ? 1.5 : 7, k(livro ? 6 : 2));
    let dq = 1.2;
    if (livro) { voo = Math.min(1, voo + (calmo ? 1 : dt / 1.35)); if (voo > .9) pausa -= calmo ? 9 : dt; if (pausa <= 0) abre = Math.min(1, abre + (calmo ? 1 : dt / 1.1)); ladoS = mix(ladoS, lado, k(7)); dq = posicionar(livro, voo, abre, dt); }
    for (const L of indo) { L.abre = Math.max(0, L.abre - (calmo ? 1 : dt / .5)); if (L.abre < .35) L.voo = Math.max(0, L.voo - (calmo ? 1 : dt / 1.1)); posicionar(L, L.voo, L.abre, dt); if (!L.voo) { L.fechar(); indo.delete(L); } }
    for (const id in destaque) for (const L of destaque[id]) if (L !== livro && !indo.has(L)) { const al = sobre === L ? 1 : 0; if (Math.abs(L.puxa - al) > .001) { L.puxa = mix(L.puxa, al, k(10)); posicionar(L, 0, 0, 0); } }
    const ov = livro ? clamp((voo - .15) * 1.6, 0, 1) * .8 : 0; veu.material.opacity = mix(veu.material.opacity, ov, k(5)); veu.visible = veu.material.opacity > .01; veu.position.z = -dq - .75; fim.uniforms.f.value = livro ? .45 : 1;
    luzLivro.intensity = mix(luzLivro.intensity, livro ? .22 : 0, k(4)); bib.feixe.visible = bib.po.visible = !livro || voo < .4;
    if (cap === 'contato' || viagem) bib.mesa.passo(dt, peca, calmo);
    const pr = peca && !document.activeElement?.closest?.('#ficha') && !$('#ficha:hover') ? peca : null; rotulo.hidden = !(sobre || vizinha || pr) || !!livro; if (!rotulo.hidden) { const t = sobre ? `${sobre.dado.titulo}, ${sobre.dado.periodo}` : pr ? pr.rotulo : `Ir para ${nome(vizinha)}`; if (rotulo.textContent !== t) rotulo.textContent = t; }
    bib.passo(T); fim.uniforms.t.value = calmo ? 0 : (T * 13) % 7; cp.render(dt);
    // máquinas lentas: reduz a resolução, em até dois passos
    if (++quadros > 40 && bruto < .5) { lentos = bruto > .034 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 45 && dpr > .8) { fraco = true; dpr = Math.max(.8, dpr * .72); lentos = 0; quadros = 0; medir(); } }
  }
  for (let i = 0; i < 3; i++) { quadro(performance.now()); await folga(0); }
  if (!calmo) await new Promise(r => setTimeout(r, Math.max(0, 3500 - performance.now()))); // tempo mínimo para a estante se completar
  ant = performance.now(); document.body.classList.add('pronto'); setTimeout(() => $('#espera').remove(), 1500);
  ir(primeira && ordem.includes(primeira) ? primeira : 'inicio', primeira ? 2.5 : 5.2);
  rd.setAnimationLoop(quadro);
  window.__bib = { quadro, cam, mesa: bib.mesa, ir, pegar, folhear, guardar, destaque, rd, estado: () => ({ cap, voo, abre, viagem: !!viagem, par: livro?.par, vira: !!livro?.vira, total: livro?.pg.total, tri: rd.info.render.triangles }) };
}
iniciar().catch((e) => { console.error(e); document.body.classList.add('pronto', 'sem3d'); abrirTexto(); });
