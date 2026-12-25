// Logos oficiais das instituições, usados só para identificar onde Bárbara trabalhou e estudou. A chave é o id do livro em content.js.
import receita from './logos/receita.png';
import manole from './logos/manole.png';
import unp from './logos/unp.png';
import unifacs from './logos/unifacs.png';
import paulus from './logos/paulus.png';
import idp from './logos/idp.png';
import espm from './logos/espm.png';
export const logos = {};
const uso = { receita, manole, docente: unp, tutora: unifacs, paulus, doutorado: idp, mestrado: espm, mba: espm, publicidade: espm };
export const carregarLogos = () => Promise.all(Object.entries(uso).map(async ([id, src]) => { const i = new Image(); i.src = src; await i.decode(); logos[id] = i; })).catch(() => {});
// centraliza em (x, y) dentro de l × a; devolve false quando não há logo
export function logo(g, l, x, y, larg, alt) {
  const i = logos[l.logo ?? l.id]; if (!i) return false; const branco = (l.logo ?? l.id) === 'doutorado', e = Math.min(larg / i.width, alt / i.height) * (branco ? .84 : 1), w = i.width * e, h = i.height * e;
  g.save(); if (branco) { g.fillStyle = '#12233b'; g.fillRect(x - w / 2 - 30, y - h / 2 - 26, w + 60, h + 52); } else g.globalCompositeOperation = 'multiply';
  g.drawImage(i, x - w / 2, y - h / 2, w, h); g.restore(); return true;
}
