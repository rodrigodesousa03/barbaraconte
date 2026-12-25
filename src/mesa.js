import * as THREE from 'three';
import { tela, TITULO, TEXTO } from './texturas.js';
// Mesa da bibliotecária, na ala de contato. Cada peça aciona um link ou botão que já existe na ficha da esquerda (campo `alvo`), então teclado e leitor de tela fazem o mesmo caminho.
const TOPO = .8;
export const FRENTE = .62; // quanto a mesa avança para dentro do salão
const S = (o) => new THREE.MeshStandardMaterial(o), torno = (p, n = 32) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
const papel = (w, h, f) => tela(w, h, (g) => { g.fillStyle = '#f4ead3'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#241710'; f(g); });

export function montarMesa(b, M, caixa) {
  const raiz = new THREE.Group(); raiz.applyMatrix4(b.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, FRENTE))); const pecas = [];
  const preto = S({ color: '#17110e', roughness: .24, metalness: .1 }), creme = S({ color: '#efe2c4', roughness: .7 }), rubro = S({ color: '#a81f17', roughness: .8 });
  const sombra = tela(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 8, 64, 64, 62); d.addColorStop(0, 'rgba(0,0,0,.75)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const mesh = (pai, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); pai.add(m); return m; };
  const peca = (id, rotulo, alvo, x, z, [w, h, d], letreiro) => {
    const g = new THREE.Group(); g.position.set(x, TOPO, z); raiz.add(g);
    const s = mesh(raiz, new THREE.PlaneGeometry(w * 1.5, d * 1.7), new THREE.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false }), x, TOPO + .003, z, -Math.PI / 2); s.renderOrder = 1;
    const a = mesh(raiz, new THREE.BoxGeometry(w + .05, h + .04, d + .06), preto, x, TOPO + h / 2, z); a.visible = false;
    if (letreiro) { const t = tela(512, 128, (g) => { g.fillStyle = '#c99a45'; g.fillRect(0, 0, 512, 128); g.strokeStyle = 'rgba(50,28,8,.8)'; g.lineWidth = 6; g.strokeRect(9, 9, 494, 110); g.fillStyle = '#1a0b03'; g.textAlign = 'center'; g.font = `72px ${TITULO}`; g.fillText(letreiro, 256, 87); });
      mesh(raiz, new THREE.BoxGeometry(.31, .08, .02), M.ouro, x, TOPO - .114, .489); mesh(raiz, new THREE.PlaneGeometry(.3, .075), S({ map: t, roughness: .5, emissive: '#fff', emissiveMap: t, emissiveIntensity: .08 }), x, TOPO - .114, .5); }
    const p = { id, rotulo, alvo, g, a, y: TOPO, sobe: .02, puxa: 0, t: 9 }; a.userData.peca = p; pecas.push(p); return p;
  };

  { // escrivaninha: dois gaveteiros, vão central, tampo com couro
    const cx = .15, l = 2.96, h = TOPO - .05, bl = (w, a, d, x, y, z, mat = M.madeira) => mesh(raiz, caixa(w, a, d), mat, x, y, z);
    bl(l, .05, .9, cx, TOPO - .025, .08); bl(l + .012, .012, .912, cx, TOPO - .044, .08, M.ouro); bl(l - .08, .12, .8, cx, TOPO - .11, .08);
    const couro = S({ color: '#5c1a1c', roughness: .62 }); mesh(raiz, new THREE.BoxGeometry(l - .22, .004, .7), M.ouro, cx, TOPO, .08); mesh(raiz, new THREE.BoxGeometry(l - .24, .005, .68), couro, cx, TOPO + .0005, .08);
    for (const s of [-1, 1]) { const x = cx + s * (l / 2 - .45); bl(.78, h - .16, .76, x, (h - .16) / 2 + .06, .08); bl(.84, .07, .82, x, .035, .08, M.escura);
      for (let k = 0; k < 2; k++) { const y = .235 + k * .27; bl(.7, .235, .02, x, y, .462, M.escura); bl(.66, .2, .03, x, y, .47); for (const q of [-.09, .09]) mesh(raiz, new THREE.SphereGeometry(.012, 12, 8), M.ouro, x + q, y + .012, .49); mesh(raiz, new THREE.TorusGeometry(.09, .007, 8, 24, Math.PI), M.ouro, x, y + .012, .5, 0, 0, Math.PI).scale.y = .42; } }
    bl(l - 1.6, .64, .03, cx, .36, .3, M.escura); bl(l - 1.78, .48, .03, cx, .37, .31);
    // poltrona
    const f = new THREE.Shape(); f.moveTo(-.29, 0); f.lineTo(-.32, .5); f.quadraticCurveTo(-.3, .74, -.13, .76); f.quadraticCurveTo(0, .84, .13, .76); f.quadraticCurveTo(.3, .74, .32, .5); f.lineTo(.29, 0); f.closePath();
    const enc = new THREE.ExtrudeGeometry(f, { depth: .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 5, curveSegments: 16 }), P = new THREE.Group(); P.position.set(.12, .56, -.6); P.rotation.set(-.1, .1, 0); raiz.add(P); mesh(P, enc, S({ color: '#1f4a3c', roughness: .5 }));
    for (const [x, y] of [[-.15, .56], [.15, .56], [0, .44], [-.15, .32], [.15, .32], [0, .66]]) mesh(P, new THREE.SphereGeometry(.014, 12, 8), M.ouro, x, y, .105);
    const pts = f.getSpacedPoints(46).filter(p => p.y > .02); for (const p of pts) mesh(P, new THREE.SphereGeometry(.0075, 8, 6), M.ouro, p.x * .97, p.y * .985 + .004, .104);
    // caneca com lápis; o vermelho é o de revisão
    const v = new THREE.Group(); v.position.set(-.02, TOPO, -.16); raiz.add(v); mesh(v, torno([[0, 0], [.05, 0], [.052, .01], [.05, .12], [.045, .12], [.045, .02]]), M.ouro);
    [['#d2281e', .02, .14, .1], ['#b98a2e', -.018, -.12, -.16], ['#12324a', 0, .05, -.2]].forEach(([c, x, rz, rx]) => { const g = new THREE.Group(); g.position.set(x, .02, 0); g.rotation.set(rx, 0, -rz); v.add(g); mesh(g, new THREE.CylinderGeometry(.0075, .0075, .2, 6), S({ color: c, roughness: .5 }), 0, .1); mesh(g, new THREE.ConeGeometry(.0075, .025, 6), creme, 0, .212); });
    // livros empilhados
    let y = TOPO; [['#7a1420', .05, .1], ['#12324a', .042, -.12], ['#b98a2e', .036, .22]].forEach(([c, h, r]) => { const g = new THREE.Group(); g.position.set(-1.1, y + h / 2, -.14); g.rotation.y = r; raiz.add(g); const m = S({ color: c, roughness: .6 }); for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(.3, .006, .21), m, 0, s * (h / 2 - .003)); mesh(g, new THREE.BoxGeometry(.3, h, .008), m, 0, 0, .105); mesh(g, new THREE.BoxGeometry(.285, h - .012, .2), creme, 0, 0, -.004); y += h; });
  }
  { // telefone de disco
    const p = peca('telefone', 'Escrever para Bárbara', '#email', -.74, .08, [.42, .3, .3], 'Escrever'), g = p.g;
    const f = new THREE.Shape([[-.13, 0], [.15, 0], [.15, .045], [.02, .17], [-.1, .17], [-.13, .1]].map(([x, y]) => new THREE.Vector2(x, y)));
    const corpo = new THREE.ExtrudeGeometry(f, { depth: .24, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3 }); corpo.translate(0, 0, -.12); corpo.rotateY(-Math.PI / 2); mesh(g, corpo, preto, 0, .012, 0);
    const disco = new THREE.Group(); disco.position.set(0, .127, .1); disco.rotation.x = -.8; g.add(disco); p.disco = disco;
    mesh(disco, new THREE.CylinderGeometry(.088, .092, .014, 40), M.ouro, 0, 0, 0, Math.PI / 2); mesh(disco, new THREE.CircleGeometry(.036, 28), creme, 0, 0, .0085);
    for (let k = 0; k < 10; k++) { const a = k / 12 * 6.283 + .9; mesh(disco, new THREE.CircleGeometry(.0125, 16), preto, Math.cos(a) * .063, Math.sin(a) * .063, .0085); }
    for (const s of [-1, 1]) for (const z of [-.075, .015]) mesh(g, new THREE.CylinderGeometry(.009, .012, .05, 10), M.ouro, s * .085, .2, z - .01);
    const fone = p.fone = new THREE.Group(); fone.position.set(0, .235, -.04); g.add(fone); mesh(fone, new THREE.CapsuleGeometry(.021, .24, 6, 16), preto, 0, .012, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) { mesh(fone, new THREE.CylinderGeometry(.034, .048, .05, 28), preto, s * .155, -.012, 0, 0, 0, s * .22); mesh(fone, new THREE.CylinderGeometry(.049, .049, .008, 28), M.ouro, s * .161, -.038, 0, 0, 0, s * .22); }
    const c = []; for (let k = 0; k <= 90; k++) { const u = k / 90; c.push(new THREE.Vector3(-.19 + Math.cos(u * 75) * .014 - Math.sin(u * Math.PI) * .03, .2 * u + .02, -.05 + Math.sin(u * 75) * .014)); }
    p.fio = mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 260, .0045, 5), preto);
  }
  { // sino de mesa
    const p = peca('sino', 'Tocar o sino', null, -.27, .12, [.27, .2, .27], 'Toque'); mesh(p.g, torno([[0, 0], [.13, 0], [.135, .012], [.12, .028], [0, .028]]), preto);
    const c = p.cupula = new THREE.Group(); c.position.y = .036; p.g.add(c); mesh(c, torno([[.118, 0], [.122, .004], [.116, .02], [.108, .05], [.088, .082], [.058, .102], [.02, .11], [0, .11]], 48), M.ouro);
    p.botao = new THREE.Group(); p.botao.position.y = .146; p.g.add(p.botao); mesh(p.botao, new THREE.CylinderGeometry(.007, .007, .04, 12), M.ouro, 0, .01); mesh(p.botao, new THREE.SphereGeometry(.02, 20, 14), M.ouro, 0, .034);
  }
  { // carimbo, almofada e cartão
    const p = peca('carimbo', 'Copiar o e-mail', '#copiar', .2, .1, [.42, .24, .3], 'Copiar'), g = p.g; p.sobe = 0;
    const t = papel(512, 340, (g) => { g.strokeStyle = 'rgba(36,23,16,.35)'; g.lineWidth = 3; for (const y of [150, 200, 250]) { g.beginPath(); g.moveTo(50, y); g.lineTo(462, y); g.stroke(); } g.font = `64px ${TITULO}`; g.fillText('E-mail', 256, 95); });
    mesh(g, new THREE.BoxGeometry(.25, .006, .166), creme, -.075, .004, .03); mesh(g, new THREE.PlaneGeometry(.25, .166), S({ map: t, roughness: .9 }), -.075, .0076, .03, -Math.PI / 2);
    const m = tela(512, 256, (g) => { g.translate(256, 128); g.rotate(-.12); g.strokeStyle = g.fillStyle = '#c1221a'; g.lineWidth = 12; g.strokeRect(-205, -62, 410, 124); g.font = `600 78px ${TEXTO}`; g.textAlign = 'center'; g.fillText('COPIADO', 0, 28); });
    p.marca = mesh(g, new THREE.PlaneGeometry(.22, .11), new THREE.MeshBasicMaterial({ map: m, transparent: true, opacity: 0, depthWrite: false }), -.075, .0085, .035, -Math.PI / 2);
    mesh(g, new THREE.BoxGeometry(.15, .022, .11), M.ouro, .14, .011, .03); mesh(g, new THREE.BoxGeometry(.13, .008, .09), rubro, .14, .025, .03);
    const c = p.cabo = new THREE.Group(); c.position.set(.14, .03, .03); g.add(c); mesh(c, new THREE.BoxGeometry(.12, .02, .075), rubro, 0, .01); mesh(c, new THREE.BoxGeometry(.13, .026, .085), M.madeira, 0, .032); mesh(c, torno([[0, 0], [.03, 0], [.018, .02], [.014, .05], [.026, .08], [.036, .11], [.03, .14], [0, .152]]), M.madeira, 0, .044); mesh(c, new THREE.TorusGeometry(.02, .005, 8, 24), M.ouro, 0, .062, 0, Math.PI / 2);
  }
  { // cartões de visita
    mesh(raiz, new THREE.BoxGeometry(.78, .045, .15), M.madeira, .83, TOPO + .0225, .12); mesh(raiz, new THREE.BoxGeometry(.79, .008, .155), M.ouro, .83, TOPO + .006, .12);
    [['linkedin', 'LinkedIn', 'Abrir o LinkedIn', '#f-linkedin', '#12324a'], ['lattes', 'Lattes', 'Abrir o Currículo Lattes', '#f-lattes', '#1d4a3a'], ['orcid', 'ORCID', 'Abrir o ORCID', '#f-orcid', '#7a1420']].forEach(([id, nome, rot, alvo, cor], k) => {
      const p = peca(id, rot, alvo, .58 + k * .25, .11, [.23, .2, .1]); p.sobe = .045;
      const t = papel(512, 360, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 512, 74); g.fillStyle = '#241710'; g.font = `104px ${TITULO}`; g.fillText(nome, 256, 212); g.font = `40px ${TEXTO}`; g.fillText('Bárbara Conte', 256, 296); });
      const c = new THREE.Group(); c.rotation.x = -.2; c.position.y = .04; p.g.add(c); for (let q = 0; q < 3; q++) mesh(c, new THREE.BoxGeometry(.225, .158, .003), creme, 0, .075, -.006 - q * .008); mesh(c, new THREE.PlaneGeometry(.225, .158), S({ map: t, roughness: .85, emissive: '#fff', emissiveMap: t, emissiveIntensity: .1 }), 0, .075, 0);
    });
  }
  { // luminária
    const g = new THREE.Group(); g.position.set(1.38, TOPO, -.1); g.rotation.y = -.35; raiz.add(g); mesh(g, torno([[0, 0], [.11, 0], [.11, .018], [.03, .04], [.014, .08], [.014, .4], [0, .4]]), M.ouro);
    mesh(g, new THREE.CylinderGeometry(.1, .1, .38, 28, 1, true, -Math.PI / 2, Math.PI), M.verde, 0, .36, .03, -Math.PI / 2, 0, Math.PI / 2); mesh(g, new THREE.CylinderGeometry(.017, .017, .26, 10), M.luz, 0, .38, .03, 0, 0, Math.PI / 2);
  }

  const suave = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  return {
    raiz, pecas, alvos: pecas.map(p => p.a),
    acionar(p) { p.t = 0; },
    passo(dt, sobre, calmo) {
      for (const p of pecas) {
        p.puxa += ((p === sobre ? 1 : 0) - p.puxa) * (calmo ? 1 : 1 - Math.exp(-10 * dt)); p.t = calmo ? (p.t < 9 ? 8 : 9) : Math.min(60, p.t + dt); const t = p.t; p.g.position.y = p.y + p.puxa * p.sobe;
        if (p.id === 'sino') { p.botao.position.y = .146 - .014 * (suave(0, .05, t) - suave(.08, .22, t)); p.cupula.rotation.z = Math.sin(t * 55) * .05 * Math.exp(-3.2 * t); }
        if (p.id === 'telefone') { const s = suave(0, .3, t) - suave(1.8, 2.3, t); p.fone.position.y = .235 + s * .11 + p.puxa * .012; p.fone.rotation.z = s * .22 + (t < 9 ? 0 : p.puxa * .03 * Math.sin(performance.now() / 45)); p.fio.scale.y = 1 + s * .45; p.disco.rotation.z = -1.6 * (suave(.1, .55, t) - suave(.7, 1.4, t)); }
        if (p.id === 'carimbo') { const vai = suave(0, .22, t) - suave(.62, .95, t), alto = Math.sin(Math.min(1, t / .3) * Math.PI) * .1 + Math.sin(Math.min(1, Math.max(0, (t - .5) / .45)) * Math.PI) * .1; p.cabo.position.set(.14 - vai * .215, .03 - vai * .021 + Math.max(0, alto) + p.puxa * .03 * (t > 1 ? 1 : 0), .03); p.marca.material.opacity = .9 * (suave(.3, .34, t) - suave(5, 6.5, t)); if (calmo) p.marca.material.opacity = t < 9 ? .9 : 0; }
      }
    },
  };
}

let som;
export function plim() { // som de sino feito na hora, sem arquivo de áudio
  try {
    som ??= new AudioContext(); som.resume(); const t = som.currentTime;
    for (const [f, v, d] of [[2093, .11, 1.9], [4202, .055, 1.2], [5650, .03, .7], [8370, .014, .35]]) { const o = som.createOscillator(), g = som.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(som.destination); o.start(t); o.stop(t + d); }
  } catch { /* sem áudio */ }
}
