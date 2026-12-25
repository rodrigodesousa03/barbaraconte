import * as THREE from 'three';
import { texLombada, texCapa, cortePaginas, paginas } from './texturas.js';

export const W = .6, H = .85;
const PL = W - .02, PA = H - .035, SEG = 26;
const LUZ = .6; // claridade do papel
let miolo;

export class Livro {
  constructor(dado, espessura, escala = 1) {
    this.dado = dado; this.T = espessura; this.g = new THREE.Group(); this.g.scale.setScalar(escala); this.escala = escala;
    const T = espessura, g = this.g;
    miolo ??= new THREE.MeshStandardMaterial({ map: cortePaginas(), roughness: .9 });
    const couro = new THREE.MeshStandardMaterial({ color: dado.cor, roughness: .62 });
    const mesh = (geo, mat, x, y, z, pai = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); pai.add(m); m.castShadow = false; return m; };
    mesh(new THREE.BoxGeometry(W, H, .015), couro, W / 2, 0, .0075);
    mesh(new THREE.BoxGeometry(PL, PA, T - .03), miolo, PL / 2, 0, T / 2);
    // lombada curva, com nervuras
    const l = texLombada(dado), matL = new THREE.MeshStandardMaterial({ map: l.map, metalnessMap: l.metal, roughnessMap: l.metal, metalness: 1, roughness: 1 });
    const cg = new THREE.CylinderGeometry(T / 2, T / 2, H, 20, 1, true, Math.PI, Math.PI); cg.scale(.45, 1, 1);
    this.dorso = [mesh(cg, matL, 0, 0, T / 2)]; // some quando o livro está aberto, atrás da capa
    if (!dado.brochura) for (const y of [.455, .245, -.285, -.455]) { const n = new THREE.CylinderGeometry(T / 2 + .005, T / 2 + .005, .014, 16, 1, true, Math.PI, Math.PI); n.scale(.5, 1, 1); this.dorso.push(mesh(n, couro, 0, y * H, T / 2)); }
    // capa articulada
    this.eixo = new THREE.Group(); this.eixo.position.z = T; g.add(this.eixo);
    mesh(new THREE.BoxGeometry(W, H, .015), couro, W / 2, 0, -.0075, this.eixo);
    const c = texCapa(dado), matC = dado.brochura ? new THREE.MeshBasicMaterial({ map: c.map, color: new THREE.Color(LUZ, LUZ, LUZ), fog: false }) : new THREE.MeshStandardMaterial({ color: '#c4c4c4', map: c.map, metalnessMap: c.metal, roughnessMap: c.metal, metalness: 1, roughness: 1 });
    mesh(new THREE.PlaneGeometry(W, H), matC, W / 2, 0, .0012, this.eixo);
    this.papel = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(LUZ, LUZ * .95, LUZ * .8), fog: false }) /* luz própria: a leitura não depende da cena */;
    const ge = new THREE.PlaneGeometry(PL, PA); ge.rotateY(Math.PI);
    this.esq = mesh(ge, this.papel(), PL / 2, 0, -.017, this.eixo); this.esq.visible = false;
    this.dir = mesh(new THREE.PlaneGeometry(PL, PA), this.papel(), PL / 2, 0, T - .0145); this.dir.visible = false;
    // folha que vira
    const gf = new THREE.PlaneGeometry(PL, PA, SEG, 1); gf.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(gf.attributes.position.count * 3).fill(1), 3)); const gv = gf.clone(); gv.setAttribute('position', gf.attributes.position); gv.setAttribute('color', gf.attributes.color);
    const uv = gv.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    this.gf = gf; this.folha = new THREE.Group(); this.folha.visible = false; g.add(this.folha);
    this.frente = mesh(gf, this.papel(), 0, 0, 0, this.folha); this.verso = mesh(gv, this.papel(), 0, 0, 0, this.folha); this.verso.material.side = THREE.BackSide; this.frente.material.vertexColors = this.verso.material.vertexColors = true;
    this.frente.frustumCulled = this.verso.frustumCulled = false;
    this.alvo = new THREE.Mesh(new THREE.BoxGeometry(W + .08, H, T + .012)); this.alvo.position.set(W / 2 - .04, 0, T / 2); this.alvo.visible = false; this.alvo.userData.livro = this; g.add(this.alvo);
    this.puxa = 0; this.par = 0; this.vira = null;
  }
  preparar() {
    if (this.tex) return;
    this.pg = paginas(this.dado); this.tex = Array.from({ length: this.pg.total }, (_, i) => this.pg.fazer(i));
    this.mostrar(0);
  }
  usar(m, i) { const t = this.tex[i]; m.material.map = t; m.material.needsUpdate = true; }
  mostrar(par) { this.par = par; this.esq.visible = this.dir.visible = true; this.usar(this.esq, par * 2); this.usar(this.dir, par * 2 + 1); }
  get pares() { return this.pg.total / 2; }
  virar(d, rapido) {
    const alvo = this.par + d; if (this.vira || alvo < 0 || alvo >= this.pares) return false;
    if (rapido) { this.mostrar(alvo); return true; }
    const a = d > 0 ? this.par : alvo;
    this.usar(this.frente, a * 2 + 1); this.usar(this.verso, a * 2 + 2);
    if (d > 0) this.usar(this.dir, a * 2 + 3); else this.usar(this.esq, a * 2);
    this.folha.visible = true; this.vira = { d, t: 0, alvo }; this.curvar(d > 0 ? 0 : 1); return true;
  }
  curvar(t) {
    const p = this.gf.attributes.position, cor = this.gf.attributes.color, th = t * Math.PI, k = 1.9 * Math.sin(th), ds = PL / SEG; let x = 0, z = this.T - .012 + t * .003;
    for (let i = 0; i <= SEG; i++) {
      const a = Math.min(Math.PI, Math.max(0, th + k * (.4 - i / SEG))), s = 1 - .5 * Math.sin(a);
      for (const j of [i, i + SEG + 1]) { p.setX(j, x); p.setZ(j, z + .002); cor.setXYZ(j, s, s, s); }
      x += Math.cos(a) * ds; z += Math.sin(a) * ds;
    }
    p.needsUpdate = cor.needsUpdate = true;
  }
  passo(dt) {
    const v = this.vira; if (!v) return;
    v.t = Math.min(1, v.t + dt / .95); const e = v.t < .5 ? 2 * v.t * v.t : 1 - (-2 * v.t + 2) ** 2 / 2;
    this.curvar(v.d > 0 ? e : 1 - e);
    if (v.t === 1) { this.mostrar(v.alvo); this.folha.visible = false; this.vira = null; }
  }
  abrir(a) { this.eixo.rotation.y = -Math.PI * a; this.eixo.position.z = this.T - .031 * a; for (const m of this.dorso) m.visible = a < .6; }
  fechar() { this.tex?.forEach(t => t.dispose()); this.tex = null; this.vira = null; this.folha.visible = this.esq.visible = this.dir.visible = false; }
}
