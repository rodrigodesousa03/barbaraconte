# Biblioteca de Bárbara Conte

Currículo interativo em forma de biblioteca 3D. O site é estático: `npm run build` gera a pasta `dist`.

## Editar

- Textos do currículo: `src/content.js`
- Glossários, números e vocabulário dos livros: `src/extras.js`
- Capas reais das publicações: `src/capas/` e `src/capas.js`
- E-mail e links da ficha de contato: `src/index.html` (e `pessoa`, em `src/content.js`)

O `llms.txt` (currículo em texto para assistentes de IA) é gerado no build a partir de `src/content.js`.

Depois de editar, rode `npm install` (só na primeira vez) e `npm run build`.

## Publicar no GitHub Pages

1. O repositório é https://github.com/rodrigodesousa03/barbaraconte (em conta gratuita, precisa ser público).
2. Em Settings > Pages > Source, escolha **GitHub Actions**.
3. Na pasta do projeto:

```bash
git init -b main
git add .
git commit -m "Biblioteca 3D de Bárbara Conte"
git remote add origin git@github.com:rodrigodesousa03/barbaraconte.git
git push -u origin main
```

O site sai em `https://rodrigodesousa03.github.io/barbaraconte/` e é atualizado a cada envio para `main`.
Se o repositório se chamar `USUARIO.github.io`, o endereço fica sem o nome do repositório.

**Domínio próprio:** configure em Settings > Pages > Custom domain. O endereço do cartão de compartilhamento acompanha no próximo envio.

## Antes de tornar público

- Bárbara revisou os textos, inclusive glossários, resumos e sinopse.
- O uso das capas foi confirmado com as editoras e revistas.

Teclado: ← → trocam de estante (ou página, ou quadro), ↑ ↓ escolhem o livro, Enter abre, G (ou Esc) guarda, 1 a 7 vão direto às seções. Os quadros da seção Diplomas saem de `src/content.js`: mostram a digitalização de `src/diplomas/`, com os dados pessoais cobertos e botão Ampliar, ou uma peça ilustrativa quando ela não existe; os logos ficam em `src/logos/`.
