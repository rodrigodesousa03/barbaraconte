import { pessoa as p, capitulos } from './content.js';
const e = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rico = (s) => e(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
export function blocos(bs) {
  let out = '', ul = false;
  for (const [t, s] of bs) { if (ul && t !== 'li') { out += '</ul>'; ul = false; } if (t === 'li' && !ul) { out += '<ul>'; ul = true; } out += t === 'h' ? `<h4>${e(s)}</h4>` : `<${t}>${rico(s)}</${t}>`; }
  return out + (ul ? '</ul>' : '');
}
const grau = { doutorado: 'Doutorado em Direito', letras: 'Licenciatura em Letras', mestrado: 'Mestrado Profissional em Comportamento do Consumidor', mba: 'MBA – Ciências do Consumo Aplicadas, Administração, Negócios e Marketing', publicidade: 'Bacharelado em Comunicação Social / Publicidade e Propaganda' };
const cheio = { faccoes: 'Facções e expansão de mercados (i)legais: lavagem de dinheiro e evasão fiscal nas organizações criminosas', desinformacao: 'Sociedade de (des)informação: direito à internet e literacia digital como combate às fake news no cenário brasileiro e português', neuro: 'Direito e neurotecnologias: neurodireitos na era digital', escrita: 'A importância da escrita ao longo dos tempos: breve história do livro' };
// Currículo completo em HTML, gerado no build: serve a leitores de tela, buscadores, impressão e a quem não tem WebGL.
export function curriculo() {
  const c = Object.fromEntries(capitulos.map(x => [x.id, x.livros]));
  const pub = (l) => `<li><strong>${l.link ? `<a href="${l.link}" target="_blank" rel="noopener">${e(cheio[l.id] ?? l.titulo)}</a>` : e(cheio[l.id] ?? l.titulo)}</strong><span>${e(l.autoria)}. ${e(l.sub)}. ${e(l.periodo)}</span></li>`;
  return `<header><h2 id="tt">${e(p.nome)}</h2><p>${e(p.cargo)}<br>${e(p.local)}</p><p><a href="mailto:${p.email}">${p.email}</a><br><a href="${p.linkedin}" target="_blank" rel="noopener">linkedin.com/in/barbaraconte1</a><br><a href="${p.lattes}" target="_blank" rel="noopener">Currículo Lattes</a>, <a href="${p.orcid}" target="_blank" rel="noopener">ORCID</a></p></header>
<section><h3>Resumo</h3>${blocos(c.prologo[0].blocos)}</section>
<section><h3>Experiência</h3>${c.experiencia.map(l => `<article><h4 class="cg">${e(l.titulo)}</h4><p class="q">${e(l.sub)}<br>${e(l.detalhe ?? l.periodo)}${l.local ? ', ' + e(l.local) : ''}</p>${blocos(l.blocos)}</article>`).join('')}</section>
<section><h3>Publicações</h3><ul class="ls">${c.publicacoes.map(pub).join('')}</ul></section>
<section><h3>Formação</h3>${c.formacao.map(l => `<article><h4 class="cg">${e(grau[l.id] ?? l.titulo)}</h4><p class="q">${e(l.sub)}<br>${e(l.periodo)}</p>${['letras', 'publicidade'].includes(l.id) ? '' : blocos(l.blocos)}</article>`).join('')}</section>
<section><h3>Idiomas</h3><ul class="ls">${c.idiomas.filter(l => l.nivel).map(l => `<li><strong>${e(l.titulo)}</strong><span>${e(l.periodo)}</span></li>`).join('')}</ul></section>
<section><h3>Competências e prêmio</h3><ul class="ls"><li>Revisão de texto</li><li>Português</li><li>Redação para SEO</li><li>Programa de Reconhecimento EAD Premia 2017</li></ul></section>`;
}

// O mesmo currículo em Markdown, para assistentes de IA (llmstxt.org). Vai para dist/llms.txt.
export function llms(site) {
  const c = Object.fromEntries(capitulos.map(x => [x.id, x.livros])), limpo = (t) => t.replace(/\*(.+?)\*/g, '$1');
  const md = (bs) => bs.map(([t, x], i) => t === 'h' ? `\n**${x}**\n` : t === 'li' ? `- ${limpo(x)}${bs[i + 1]?.[0] === 'li' ? '' : '\n'}` : `${limpo(x)}\n`).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const item = (l, nome, corpo = true) => `### ${nome}\n\n${l.sub.replace(/\.$/, '')}. ${l.detalhe ?? l.periodo}${l.local ? `. ${l.local}` : ''}.${corpo ? '\n\n' + md(l.blocos) : ''}`;
  return `# ${p.nome}

> ${p.cargo}, doutora em Direito (IDP, 2026) e autora. Tem trajetória anterior em edição e revisão de textos, educação a distância e marketing. Atua em ${p.local}.

Este arquivo traz em texto o currículo completo do site, que é uma biblioteca em 3D.

## Contato e perfis

${site ? `- [Site](${site}/)\n` : ''}- E-mail: ${p.email}
- [LinkedIn](${p.linkedin})
- [Currículo Lattes](${p.lattes})
- [ORCID](${p.orcid})

## Resumo, nas palavras de Bárbara

${md(c.prologo[0].blocos)}

## Experiência

${c.experiencia.map(l => item(l, l.titulo)).join('\n\n')}

## Publicações

${c.publicacoes.map(l => `### ${cheio[l.id] ?? l.titulo}\n\n${l.periodo}. ${l.autoria}. ${l.sub}.${l.link ? ` [Ler o original](${l.link})` : ''}\n\n${md(l.blocos.filter((b, i, a) => !/^(Subtítulo|Título completo|Autoria)$/.test((b[0] === 'h' ? b : a.slice(0, i).findLast(x => x[0] === 'h'))?.[1])))}`).join('\n\n')}

## Formação

${c.formacao.map(l => item(l, grau[l.id] ?? l.titulo, !['letras', 'publicidade'].includes(l.id))).join('\n\n')}

## Idiomas

${c.idiomas.filter(l => l.nivel).map(l => `- ${l.titulo}: ${l.periodo.toLowerCase()}`).join('\n')}

## Competências e prêmio

- Revisão de texto
- Português
- Redação para SEO
- Prêmio: Programa de Reconhecimento EAD Premia 2017
`;
}
