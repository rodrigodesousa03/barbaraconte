// Todo o conteúdo do currículo fica aqui. Edite este arquivo e rode "npm run build".
// Blocos de página: h (subtítulo), p (parágrafo), li (item), nota (texto pequeno).
// Trechos entre *asteriscos* recebem o grifo de caneta vermelha nas páginas.

export const pessoa = {
  nome: 'Bárbara Conte',
  cargo: 'Auditora-Fiscal da Receita do Distrito Federal',
  local: 'Brasília, Distrito Federal',
  email: 'barbaraconte01@gmail.com',
  linkedin: 'https://www.linkedin.com/in/barbaraconte1',
  lattes: 'http://lattes.cnpq.br/7246535122964972',
  orcid: 'https://orcid.org/0009-0009-8198-5537',
};

export const capitulos = [
  {
    id: 'prologo', nav: 'Prólogo', titulo: 'Prólogo',
    texto: 'O livro sobre a mesa resume a história: do texto à sala de aula, e da sala de aula ao serviço público.',
    livros: [
      { id: 'resumo', lombada: 'Bárbara Conte', titulo: 'Bárbara Conte', sub: 'Prólogo', periodo: 'Resumo', cor: '#7a1420',
        blocos: [
          ['h', 'Hoje'],
          ['p', 'Atualmente exerço a função de *Auditora-Fiscal da Receita do Distrito Federal*. Sou *doutora em Direito* (IDP, 2026).'],
          ['h', 'Antes'],
          ['p', 'Fui profissional das áreas Educacional (Tutoria, Docência e Coordenação) e Editorial (Editora, Produtora Editorial, Marketing Editorial, Revisora).'],
          ['p', 'Tenho experiência em Comunicação, com ênfase em *Redação, Preparação e Revisão de textos* e Editoração (PAULUS e Cia do eBook); Marketing e Educação, com ênfase em Tutoria (FACS Serviços Educacionais) e Docência EAD do Ensino Superior (Universidade Potiguar).'],
          ['h', 'Na PAULUS Editora'],
          ['p', 'Fui *única responsável por toda a revisão e aprovação final* dos textos de Marketing, atendendo à demanda de todas as áreas internas e das 27 livrarias espalhadas pelo Brasil.'],
          ['h', 'Nas revistas'],
          ['p', 'Participei como membro de corpo editorial (revisão) das revistas Páginas Abertas (PAULUS Editora) e ViB – Very Important Brazilians (Alemanha).'],
          ['h', 'Como empreendedora'],
          ['p', 'Minha vivência na Editora Cia do eBook Ltda. possibilitou *visão holística do trabalho de uma editora*: produção (elaboração de textos e revisão), atendimento ao cliente (autores e consumidores) e seu funcionamento comercial, financeiro e administrativo.'],
          ['h', 'E ainda'],
          ['p', 'Trabalhei como coordenadora de cursos on-line e presencial (Manole Educação) e revisora freelancer da língua portuguesa.'],
        ] },
    ],
  },
  {
    id: 'experiencia', nav: 'Experiência', titulo: 'Experiência',
    texto: 'Oito volumes, do mais recente ao mais antigo. Escolha um para tirar da estante.',
    livros: [
      { id: 'receita', lombada: 'Receita do DF', titulo: 'Auditora-Fiscal da Receita', sub: 'Governo do Distrito Federal', periodo: 'Desde 2022', detalhe: 'Janeiro de 2022 até hoje', local: 'Brasília, DF', cor: '#12324a',
        blocos: [
          ['h', 'Gerência de Restituição de Tributos Diretos (GERDI)'],
          ['p', 'Efetuar *análise de pedidos de restituição* de:'],
          ['li', 'tributos diretos;'],
          ['li', 'ISS de profissionais autônomos;'],
          ['li', 'ICMS de feirantes ou ambulantes;'],
          ['li', 'ICMS sobre combustíveis, energia elétrica, telecomunicações e construção civil suportados pelas embaixadas, escritórios de embaixadas, consulados e organismos internacionais.'],
          ['p', 'Executar a *restituição/compensação de Imposto de Renda* retido na fonte indevidamente por órgão público ou entidade distrital.'],
          ['p', 'Demais atividades atribuídas na área de atuação.'],
        ] },
      { id: 'revisao', lombada: 'Revisão Bárbara', titulo: 'Revisora de textos', sub: 'Revisão Bárbara', periodo: '2018–2021', detalhe: 'Janeiro de 2018 a dezembro de 2021', cor: '#8c1c22',
        blocos: [
          ['h', 'O serviço'],
          ['p', 'Serviço de revisão para *todos os gêneros textuais*: trabalhos acadêmicos, artigos, livros, entre outros, com a utilização da nova gramática da língua portuguesa.'],
        ] },
      { id: 'manole', lombada: 'Manole Conteúdo', titulo: 'Coordenadora de EAD', sub: 'Manole Conteúdo', periodo: '2018', detalhe: 'Janeiro a março de 2018', local: 'Barueri', cor: '#1d4a3a',
        blocos: [
          ['h', 'Cursos'],
          ['li', '*Coordenação de cursos* on-line e presencial.'],
          ['li', 'Design instrucional: planejamento, organização, formatação e desenvolvimento do curso, desde a fase de concepção do projeto junto aos coordenadores científicos.'],
          ['li', 'Atualização da LCMS: atualização e acompanhamento técnico e pedagógico do ambiente virtual e acompanhamento da vida acadêmica dos alunos.'],
          ['li', 'Formatação e revisão de todo material didático e atividades pedagógicas na plataforma EAD.'],
          ['li', 'Tutoria.'],
          ['h', 'Aulas e transmissões'],
          ['li', 'Acompanhamento e gravação das aulas em *estúdio e hospitais* e transmissão ao vivo.'],
          ['li', 'Webinar: todo o processo de construção com a equipe de design, marketing, TI e transmissão.'],
          ['h', 'Professores e eventos'],
          ['li', 'Acompanhamento no processo de contratação dos professores, desde o convite até a finalização das gravações das aulas, assinatura do contrato e pagamento.'],
          ['li', 'Participação em congressos, feiras, simpósios e eventos na área da Saúde em São Paulo e outros estados, *representando a Manole Educação*.'],
        ] },
      { id: 'vib', lombada: 'Revista ViB', titulo: 'Revisora de textos', sub: 'Revista Bilíngue ViB, Alemanha', periodo: '2014–2018', detalhe: 'Abril de 2014 a janeiro de 2018', local: 'São Paulo e Região', cor: '#b98a2e',
        blocos: [
          ['h', 'Very Important Brazilians'],
          ['p', 'Atendimento ao cliente na Alemanha: *revista bilíngue ViB*.'],
          ['p', 'Membro de corpo editorial (revisão) da revista, de 2015 a 2018.'],
        ] },
      { id: 'docente', lombada: 'Universidade Potiguar', titulo: 'Docente', sub: 'EAD Laureate, Universidade Potiguar (UnP)', periodo: '2017', detalhe: 'Agosto a dezembro de 2017', local: 'São Paulo e Região', cor: '#4a2352',
        blocos: [
          ['h', 'Disciplinas ministradas'],
          ['li', 'Gestão do conhecimento e inteligência competitiva'],
          ['li', 'Tópicos especiais em negócios'],
          ['li', 'Projeto integrado I – Marketing'],
          ['li', 'Projeto integrado II – Marketing'],
          ['li', 'Tópicos avançados em Previdência Social'],
          ['li', 'Estratégias mercadológicas'],
          ['li', 'Captação e desenvolvimento de pessoas'],
          ['h', 'Planejamento'],
          ['li', 'Participação de reuniões de planejamento, colegiado e Núcleo Docente Estruturante (NDE).'],
          ['li', 'Desenvolvimento dos *Planos de Ensino e Planos de Aulas*, conforme diretrizes institucionais.'],
          ['li', 'Atendimento às diretrizes estabelecidas pela Coordenação de Curso e Diretoria Acadêmica de EAD.'],
          ['li', 'Participação de eventos de formação continuada propostos pela IES.'],
          ['h', 'Conteúdo'],
          ['li', '*Produção e validação de conteúdos* e materiais instrucionais, inclusive vídeos, de disciplinas ministradas.'],
          ['li', 'Elaboração de questões e respectivas rubricas para composição das avaliações de aprendizagem.'],
          ['li', 'Desenvolvimento de roteiros para vídeos e objetos de aprendizagem.'],
          ['li', 'Realização de web conferências conforme calendário acadêmico da modalidade a distância.'],
          ['h', 'Estudantes e tutores'],
          ['li', 'Orientação aos tutores nas questões acadêmicas das disciplinas ministradas, prevendo materiais complementares ao processo educativo.'],
          ['li', 'Acolhimento às solicitações de esclarecimento de conteúdo dos estudantes.'],
          ['li', 'Aplicação de ações direcionadas ao *sucesso acadêmico* e contenção da evasão.'],
        ] },
      { id: 'tutora', lombada: 'UNIFACS', titulo: 'Tutora', sub: 'EAD Laureate, UNIFACS (Área de Negócios)', periodo: '2016–2017', detalhe: 'Agosto de 2016 a julho de 2017', local: 'São Paulo e Região', cor: '#a34a26',
        blocos: [
          ['h', 'Projeto relevante'],
          ['p', 'Desenvolvimento do curso de pós-graduação a distância *“Coolhunting”*.'],
          ['h', 'Atuação'],
          ['li', 'Planejamento e desenvolvimento de orientações pedagógicas, visando ao desenvolvimento acadêmico dos estudantes.'],
          ['li', '*Interface entre os estudantes, o conteúdo* e a instituição de ensino.'],
          ['li', 'Acompanhamento e incentivo à participação dos estudantes nas atividades pedagógicas on-line, eventos síncronos (em web conferência), fóruns e demais atividades previstas nas disciplinas.'],
          ['li', 'Acompanhamento do cumprimento do cronograma de realização do curso e entrega das atividades de aprendizagem.'],
          ['li', 'Correção de atividades avaliativas realizadas pelos alunos.'],
        ] },
      { id: 'ciaebook', lombada: 'Cia do eBook', titulo: 'Cofundadora e Diretora Executiva', sub: 'Editora Cia do eBook Ltda.', periodo: '2014–2016', local: 'Timburi, SP', cor: '#2f5d6b',
        blocos: [
          ['h', 'A editora'],
          ['p', 'Criação, revisão (técnica e textual), tradução, diagramação, editoração, criação de capa e *publicação de livros digitais no formato ePub*.'],
          ['h', 'Do original ao leitor'],
          ['li', 'Parecer editorial.'],
          ['li', 'Distribuição, book trailer, press release e sites.'],
          ['li', 'Publicação em redes sociais e relacionamento com o consumidor.'],
          ['h', 'A empresa'],
          ['p', 'Funções administrativas gerais de *organização, planejamento e orientação* de recursos financeiros, físicos, tecnológicos e humanos.'],
        ] },
      { id: 'paulus', lombada: 'PAULUS Editora', titulo: 'Assessora de redação e revisão', sub: 'Pia Sociedade de São Paulo (PAULUS Editora)', periodo: '2013–2014', detalhe: 'Maio de 2013 a agosto de 2014', local: 'São Paulo e Região', cor: '#23263a',
        blocos: [
          ['h', 'Atuação'],
          ['li', 'Revisão e *aprovação final de todos os conteúdos* de Marketing da Editora, atendendo à demanda de todas as áreas internas, além das 27 livrarias espalhadas pelo Brasil.'],
          ['li', 'Criação de conteúdo escrito para campanhas de reposicionamento, lançamento e modernização de produtos, campanhas de mala direta e e-mail marketing e gestão de crise em redes sociais.'],
          ['li', 'Revisão e redação de *sinopses de livros* e dos lançamentos para o e-commerce.'],
          ['li', 'Redação de comerciais de televisão, chamadas e textos publicitários para campanhas, anúncios em revistas, bâneres e fôlderes.'],
          ['li', 'Revisão dos releases da Assessoria de Imprensa e dos artigos e matérias da *revista Páginas Abertas*.'],
          ['li', 'Revisão dos materiais de Divulgação: minicatálogos, calendários, fôlderes, projetos pedagógicos e comunicados.'],
          ['h', 'Projeto relevante'],
          ['li', '*Reestruturação dos catálogos* da Editora para torná-los mais objetivos e entendíveis, através da definição das informações e quantidade das obras divulgadas.'],
        ] },
    ],
  },
  {
    id: 'publicacoes', nav: 'Publicações', titulo: 'Publicações',
    texto: 'Artigos, um capítulo, uma palestra e dois livros autorais, entre eles um romance.',
    livros: [
      { id: 'faccoes', lombada: 'Mercados (i)legais', titulo: 'Facções e expansão de mercados (i)legais', sub: 'Revista de Doutrina Jurídica, v. 117', periodo: 'Artigo, 2026', cor: '#1f3a48', brochura: true, link: 'https://doi.org/10.64544/rdj.v117i00.1165', autoria: 'Bárbara Conte',
        blocos: [['h', 'Subtítulo'], ['p', 'Lavagem de dinheiro e evasão fiscal nas organizações criminosas'], ['h', 'Do que trata'], ['p', 'A relação entre crime, mercados ilícitos e violência, sob um olhar sociológico das facções criminais. O estudo examina *a lavagem de dinheiro e a evasão fiscal* usadas na expansão de mercados.'], ['h', 'Conclusão'], ['p', 'Os esquemas se estendem a diversos setores da economia e *exigem respostas institucionais coordenadas* do poder público.']] },
      { id: 'desinformacao', lombada: '(Des)informação', titulo: 'Sociedade de (Des)informação', sub: 'Revista Meritum, v. 20, n. 1 (jan./jun. 2025), p. 8–29', periodo: 'Artigo, 2026', cor: '#2b2c2b', brochura: true, link: 'https://doi.org/10.46560/meritum.v20i1.10105', autoria: 'Natacha Souza John, Bárbara Conte e Grace Ladeira Garbaccio',
        blocos: [['h', 'Título completo'], ['p', 'Sociedade de (des)informação: *direito à internet e literacia digital* como combate às fake news no cenário brasileiro e português'], ['h', 'Autoria'], ['p', 'Natacha Souza John, *Bárbara Conte* e Grace Ladeira Garbaccio'], ['h', 'Palavras-chave'], ['p', 'Sociedade de informação, desinformação, fake news, literacia digital']] },
      { id: 'neuro', lombada: 'Neurodireitos', titulo: 'Direito e neurotecnologias', sub: 'Direito & TI, v. 1, n. 22, p. 1–12', periodo: 'Artigo, 2026', cor: '#0b3f98', brochura: true, link: 'https://doi.org/10.63451/dti.v1i22.294', autoria: 'Bárbara Conte',
        blocos: [['h', 'Subtítulo'], ['p', 'Neurodireitos na era digital'], ['h', 'Do que trata'], ['p', 'O impacto e as implicações éticas de tecnologias que controlam dispositivos pela atividade cerebral, com atenção à *proteção dos dados neurais*, à transparência algorítmica e ao risco de manipulação do comportamento.'], ['h', 'Conclusão'], ['p', 'É urgente *um marco regulatório* que garanta os direitos fundamentais nesse contexto.']] },
      { id: 'preconceito', lombada: 'Preconceito', titulo: 'A influência do preconceito na decisão de escolha do consumidor', sub: 'Em “Administração, Empreendedorismo e Inovação 5”', periodo: 'Capítulo, 2019', cor: '#643a62', brochura: true, link: 'https://doi.org/10.22533/at.ed.7651911114', autoria: 'Bárbara Conte e George Bedinelli Rossi',
        blocos: [['h', 'Autoria'], ['p', '*Bárbara Conte* e George Bedinelli Rossi'], ['h', 'Livro'], ['p', 'Administração, Empreendedorismo e Inovação 5. Ponta Grossa: Atena Editora, 2019, p. 47–58.'], ['p', 'Organização de João Dallamuta, Luiz César de Oliveira e Henrique Ajuz Holzmann.'], ['h', 'Origem'], ['p', 'Tem o mesmo título da *dissertação de mestrado* de Bárbara na ESPM, orientada por Rossi.']] },
      { id: 'escrita', lombada: 'História do livro', titulo: 'A importância da escrita ao longo dos tempos', sub: 'Primeiro Seminário Nacional de Iniciação Científica, EAD Laureate', periodo: 'Palestra, 2016', cor: '#a34a26', brochura: true, autoria: 'Bárbara Conte',
        blocos: [['h', 'Subtítulo'], ['p', '*Breve história do livro*'], ['h', 'Onde'], ['p', 'Primeiro Seminário Nacional de Iniciação Científica, promovido pela EAD Laureate em São Paulo.'], ['h', 'Palavras-chave'], ['p', 'Livro, escrita, história do livro']] },
      { id: 'divagacoes', lombada: 'Divagações', titulo: 'Divagações', sub: 'Editora Cia do eBook', periodo: 'Livro digital, 2014', cor: '#4a2352', brochura: true, autoria: 'Bárbara Conte',
        blocos: [['h', 'O livro'], ['p', '*Compilação de textos* de Bárbara Conte, em formato digital.'], ['h', 'Ficha'], ['p', 'Timburi: Editora Cia do eBook, 2014.'], ['p', 'ISBN 978-85-68227-01-5']] },
      { id: 'destino', lombada: 'Destino ou ilusão', titulo: 'Destino ou ilusão', sub: 'Editora Baraúna', periodo: 'Romance, 2012', cor: '#8f3f3c', brochura: true, autoria: 'Bárbara Conte',
        blocos: [['h', 'Sinopse'], ['p', 'Cecília Helena e Pedro Antônio se conhecem de forma curiosa e despertam interesse mútuo. Enquanto o sentimento cresce, ela se pergunta se os acontecimentos são *pistas do destino ou coincidências da ilusão*.'], ['p', 'Entre os dois, um ódio desejoso ou um desejo odioso.'], ['h', 'Ficha'], ['p', 'Romance, 215 páginas. São Paulo: Editora Baraúna, 2012.'], ['p', 'ISBN 978-85-7923-633-4']] },
    ],
  },
  {
    id: 'formacao', nav: 'Formação', titulo: 'Formação',
    texto: 'Da Publicidade ao doutorado em Direito, com uma parada nas Letras.',
    livros: [
      { id: 'doutorado', lombada: 'Direito', titulo: 'Doutorado em Direito', sub: 'Instituto Brasileiro de Ensino, Desenvolvimento e Pesquisa (IDP)', periodo: '2024–2026', local: 'Brasília, DF', cor: '#7a1420', blocos: [['h', 'Tese'], ['p', '*A plataformização do comércio eletrônico transnacional* e o tratamento tributário-aduaneiro das importações de pequeno valor no Brasil: estudo de caso do Programa Remessa Conforme'], ['h', 'Orientador'], ['p', 'Celso de Barros Correia Neto'], ['h', 'Palavras-chave'], ['p', 'Remessa conforme, tributação de remessas de pequeno valor, de minimis, tributação 4.0, comércio eletrônico transfronteiriço']] },
      { id: 'letras', lombada: 'Letras', titulo: 'Licenciatura em Letras', sub: 'Claretiano Centro Universitário', periodo: '2017–2018', cor: '#1d4a3a', blocos: [['h', 'Instituição'], ['p', 'Claretiano Centro Universitário'], ['h', 'Habilitação'], ['p', '*Licenciatura em Língua Portuguesa*']] },
      { id: 'mestrado', lombada: 'Consumidor', titulo: 'Mestrado em Comportamento do Consumidor', sub: 'Escola Superior de Propaganda e Marketing (ESPM)', periodo: '2015–2017', cor: '#12324a', blocos: [['h', 'Dissertação'], ['p', '*A influência do preconceito na decisão de escolha do consumidor*'], ['h', 'Orientador'], ['p', 'George Bedinelli Rossi'], ['h', 'Palavras-chave'], ['p', 'Preconceito, autodepreciação, xenocentrismo, livro nacional, comportamento do consumidor']] },
      { id: 'mba', lombada: 'MBA', titulo: 'MBA em Ciências do Consumo Aplicadas', sub: 'Escola Superior de Propaganda e Marketing (ESPM)', periodo: '2013–2014', cor: '#b98a2e', blocos: [['h', 'Trabalho final'], ['p', '*Tipologias BAV e a construção de personagens*: um estudo sobre telenovelas da Rede Globo'], ['h', 'Orientador'], ['p', 'Paulo Roberto Ferreira da Cunha'], ['h', 'Carga horária'], ['p', '405 horas-aula']] },
      { id: 'publicidade', lombada: 'Publicidade', titulo: 'Comunicação Social', sub: 'Escola Superior de Propaganda e Marketing (ESPM)', periodo: '2009–2012', cor: '#4a2352', blocos: [['h', 'Instituição'], ['p', 'Escola Superior de Propaganda e Marketing (ESPM)'], ['h', 'Grau'], ['p', 'Bacharelado em Comunicação Social / *Publicidade e Propaganda*']] },
      { id: 'cursos', lombada: 'Cursos', titulo: 'Formação complementar', sub: 'ENAP e Escola de Governo do DF', periodo: '2020–2023', cor: '#23263a', blocos: [
        ['h', 'Escola de Governo do DF (EGOV-DF)'], ['li', '*Comunicando em Libras*, 40 horas, 2023'], ['li', 'Ética: uma questão de escolha, 20 horas, 2022'],
        ['h', 'Escola Nacional de Administração Pública (ENAP)'], ['li', '*Análise de Dados como Suporte à Tomada de Decisão*, 30 horas, 2021'], ['li', 'Equilíbrio Fiscal, 40 horas, 2020'], ['li', 'Básico em Orçamento Público, 30 horas, 2020']] },
    ],
  },
  {
    id: 'idiomas', nav: 'Idiomas', titulo: 'Idiomas e competências',
    texto: 'Cinco línguas, as principais competências e um prêmio.',
    livros: [
      { id: 'portugues', lombada: 'Português', titulo: 'Português', sub: 'Idioma', periodo: 'Nativo ou bilíngue', cor: '#1d4a3a', nivel: 5, blocos: [['h', 'Nível'], ['p', '*Nativo ou bilíngue*']] },
      { id: 'ingles', lombada: 'Inglês', titulo: 'Inglês', sub: 'Idioma', periodo: 'Profissional completo', cor: '#12324a', nivel: 4, blocos: [['h', 'Nível'], ['p', '*Profissional completo*']] },
      { id: 'italiano', lombada: 'Italiano', titulo: 'Italiano', sub: 'Idioma', periodo: 'Profissional', cor: '#a34a26', nivel: 3, blocos: [['h', 'Nível'], ['p', '*Profissional*']] },
      { id: 'espanhol', lombada: 'Espanhol', titulo: 'Espanhol', sub: 'Idioma', periodo: 'Elementar', cor: '#b98a2e', nivel: 1, blocos: [['h', 'Nível'], ['p', '*Elementar*']] },
      { id: 'frances', lombada: 'Francês', titulo: 'Francês', sub: 'Idioma', periodo: 'Elementar', cor: '#4a2352', nivel: 1, blocos: [['h', 'Nível'], ['p', '*Elementar*']] },
      { id: 'competencias', lombada: 'Competências', titulo: 'Principais competências', sub: 'O que ela faz', periodo: 'Texto e língua', cor: '#8c1c22', blocos: [['h', 'Principais competências'], ['li', '*Revisão de texto*'], ['li', 'Português'], ['li', 'Redação para SEO']] },
      { id: 'premio', lombada: 'EAD Premia', titulo: 'EAD Premia 2017', sub: 'Programa de Reconhecimento', periodo: 'Prêmio, 2017', cor: '#23263a', blocos: [['h', 'Prêmio'], ['p', '*Programa de Reconhecimento EAD Premia 2017*']] },
    ],
  },
  { id: 'contato', nav: 'Contato', titulo: 'Contato', texto: 'Na mesa da bibliotecária: o telefone escreve, o carimbo copia o e-mail e os cartões abrem os perfis.', livros: [] },
];

// Parede de diplomas: um quadro por curso. O verso dos cinco diplomas repete o conteúdo do livro correspondente em Formação.
{
  const f = capitulos.find(c => c.id === 'formacao'), graus = [['doutorado', 'Doutorado', 'IDP'], ['mestrado', 'Mestrado', 'ESPM'], ['mba', 'MBA', 'ESPM'], ['letras', 'Letras', 'Claretiano'], ['publicidade', 'Publicidade', 'ESPM']];
  const curso = (id, lombada, titulo, curto, sub, horas, periodo) => ({ id, lombada, titulo, curto, sub, periodo, cor: '#23263a', curso: true, blocos: [['h', 'Curso'], ['p', `*${titulo}*`], ['h', 'Instituição'], ['p', sub], ['h', 'Carga horária'], ['p', `${horas} horas`]] });
  const EGOV = 'Escola de Governo do Distrito Federal', ENAP = 'Escola Nacional de Administração Pública';
  capitulos.splice(capitulos.indexOf(f) + 1, 0, {
    id: 'diplomas', nav: 'Diplomas', titulo: 'Diplomas e cursos', texto: 'Dez quadros na parede. Escolha um para ver de perto e vire para ler o verso.',
    livros: [
      ...graus.map(([id, lombada, curto]) => ({ ...f.livros.find(l => l.id === id), id: 'q-' + id, logo: id, lombada, curto })),
      curso('q-libras', 'Libras', 'Comunicando em Libras', 'EGOV-DF', EGOV, 40, '2023'), curso('q-etica', 'Ética', 'Ética: uma questão de escolha', 'EGOV-DF', EGOV, 20, '2022'),
      curso('q-dados', 'Análise de Dados', 'Análise de Dados como Suporte à Tomada de Decisão', 'ENAP', ENAP, 30, '2021'), curso('q-equilibrio', 'Equilíbrio Fiscal', 'Equilíbrio Fiscal', 'ENAP', ENAP, 40, '2020'), curso('q-orcamento', 'Orçamento Público', 'Básico em Orçamento Público', 'ENAP', ENAP, 30, '2020'),
    ],
  });
}

// Janelas do salão: Brasília vista de um ponto na Esplanada, ao lado da Catedral, em sentido horário a partir do Contato.
export const vistas = [
  { id: 'alvorada', nav: 'Alvorada', titulo: 'Palácio da Alvorada', texto: 'A leste, a residência oficial da Presidência, desenhada por Oscar Niemeyer e inaugurada em 1958. As colunas viraram símbolo da cidade.' },
  { id: 'ponte-jk', nav: 'Ponte JK', titulo: 'Ponte JK', texto: 'A sudeste, três arcos de aço cruzam a pista sobre o Lago Paranoá. O projeto é de Alexandre Chan, e a ponte foi inaugurada em 2002.' },
  { id: 'dom-bosco', nav: 'Dom Bosco', titulo: 'Santuário Dom Bosco', texto: 'A oeste, na W3 Sul, um cubo de colunas em arco com paredes de vitral em tons de azul. O projeto é de Carlos Alberto Naves.' },
  { id: 'torre-de-tv', nav: 'Torre de TV', titulo: 'Torre de TV', texto: 'A noroeste, o projeto de Lucio Costa, com um mirante sobre o Eixo Monumental. Na frente, os jatos da Fonte Luminosa.' },
  { id: 'museu-nacional', nav: 'Museu Nacional', titulo: 'Museu Nacional', texto: 'Logo ao lado, a cúpula de Oscar Niemeyer, aberta em 2006, com a rampa que sai para o ar livre e volta. Ao fundo, o Memorial JK.' },
];
