// Capas reais das publicações (imagens das próprias editoras e revistas). A chave é o id do livro em content.js.
import desinformacao from './capas/desinformacao.jpg';
import neuro from './capas/neuro.jpg';
import preconceito from './capas/preconceito.jpg';
import destino from './capas/destino.jpg';
export const capas = {};
export const carregarCapas = () => Promise.all(Object.entries({ desinformacao, neuro, preconceito, destino }).map(async ([id, src]) => { const i = new Image(); i.src = src; await i.decode(); capas[id] = i; })).catch(() => {});
