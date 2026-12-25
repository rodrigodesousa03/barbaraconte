// Digitalizações reais dos diplomas. RG, nascimento e cidade natal foram apagados e trocados por um desfoque de letras inventadas; as assinaturas são as reais, com desfoque forte. A chave é o id do quadro em content.js.
// Nunca guarde aqui a digitalização original: o repositório e o site são públicos.
import mestrado from './diplomas/mestrado.webp';
import mba from './diplomas/mba.webp';
import letras from './diplomas/letras.webp';
import publicidade from './diplomas/publicidade.webp';
export const diplomas = {};
export const carregarDiplomas = () => Promise.all(Object.entries({ 'q-mestrado': mestrado, 'q-mba': mba, 'q-letras': letras, 'q-publicidade': publicidade }).map(async ([id, src]) => { const i = new Image(); i.src = src; await i.decode(); diplomas[id] = i; })).catch(() => {});
