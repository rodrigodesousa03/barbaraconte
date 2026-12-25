import * as THREE from 'three';
import { diplomas } from './diplomas.js';
import { texQuadro, texVerso, tela } from './texturas.js';
// Quadro da parede de diplomas. Tem a mesma interface do Livro, para voar da parede até a mão.
const LUZ = .62, LUZ_REAL = .86; let ouro, fundo, brilho;
export class Quadro {
  constructor(dado, w, h) {
    this.quadro = true; this.real = !!diplomas[dado.id]; this.dado = dado; this.w = w + .07; this.h = h + .07; this.T = .03; this.escala = 1; this.g = new THREE.Group(); this.puxa = 0; this.par = 0; this.vira = null; this.pg = { total: 2 }; this.lado = this.giro = 0; this.ph = h / w;
    ouro ??= new THREE.MeshStandardMaterial({ color: '#c9953c', metalness: .9, roughness: .34 }); fundo ??= new THREE.MeshStandardMaterial({ color: '#3a2418', roughness: .8 });
    brilho ??= tela(256, 256, (g) => { const d = g.createLinearGradient(0, 0, 256, 90); [[0, 0], [.4, 0], [.48, 1], [.56, .25], [.6, .8], [.66, 0], [1, 0]].forEach(([p, a]) => d.addColorStop(p, `rgba(255,255,255,${a})`)); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
    const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); this.g.add(o); return o; };
    m(new THREE.BoxGeometry(w + .04, h + .04, .018), fundo, 0, 0, 0);
    for (const s of [-1, 1]) { m(new THREE.BoxGeometry(w + .07, .035, .04), ouro, 0, s * (h + .035) / 2, .004); m(new THREE.BoxGeometry(.035, h + .07, .04), ouro, s * (w + .035) / 2, 0, .004); }
    const t = texQuadro(dado, this.ph); t.anisotropy = 16;
    this.frente = m(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), 0, 0, .011);
    this.verso = m(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#000' }), 0, 0, -.018); this.verso.rotation.y = Math.PI; this.verso.visible = false;
    this.vidro = m(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: brilho.clone(), transparent: true, opacity: 0, depthWrite: false }), 0, 0, .013); this.vidro.visible = false;
    this.alvo = m(new THREE.BoxGeometry(w + .07, h + .07, .06), fundo, 0, 0, 0); this.alvo.visible = false; this.alvo.userData.livro = this; this.luz(0);
  }
  luz(e) { const b = this.real ? .6 : .4, v = b + this.puxa * .14 + ((this.real ? LUZ_REAL : LUZ) - b) * e, n = this.real ? .5 + e / 2 : 0; this.frente.material.color.setRGB(v, v * (.95 + .03 * n), v * (.84 + .09 * n)); }
  preparar() { if (this.tex) return; this.tex = texVerso(this.dado, this.ph); const c = this.verso.material; c.map = this.tex; c.color.setRGB(LUZ, LUZ * .95, LUZ * .82); c.needsUpdate = true; this.verso.visible = this.vidro.visible = true; }
  passo(dt, mx = 0) { this.giro += (this.lado - this.giro) * (dt ? 1 - Math.exp(-7 * dt) : 0); this.vidro.material.map.offset.x = -mx * .55; this.vidro.material.opacity = this.real ? .05 : .13; }
  abrir() {}
  fechar() { this.tex?.dispose(); this.tex = null; this.lado = this.giro = 0; this.verso.visible = this.vidro.visible = false; }
}
