// Digitalizações reais dos diplomas, já com documentos, data de nascimento e assinaturas cobertos na própria imagem. A chave é o id do quadro em content.js.
// Nunca guarde aqui a digitalização original: o repositório e o site são públicos.
import publicidade from './diplomas/publicidade.jpg';
export const diplomas = {};
export const carregarDiplomas = () => Promise.all(Object.entries({ 'q-publicidade': publicidade }).map(async ([id, src]) => { const i = new Image(); i.src = src; await i.decode(); diplomas[id] = i; })).catch(() => {});
