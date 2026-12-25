// Divide o trabalho pesado da montagem em fatias: devolve o controle ao navegador entre um quadro e outro, para a abertura não travar.
let inicio = performance.now();
const canal = new MessageChannel(); let fila = []; canal.port1.onmessage = () => { const f = fila; fila = []; inicio = performance.now(); f.forEach(r => r()); };
const proximo = () => new Promise(r => { let ok = false; const vai = () => { if (ok) return; ok = true; fila.push(r); canal.port2.postMessage(0); }; requestAnimationFrame(vai); setTimeout(vai, 60); }); // o setTimeout cobre a aba em segundo plano
export const folga = (limite = 7) => performance.now() - inicio > limite ? proximo() : undefined;
