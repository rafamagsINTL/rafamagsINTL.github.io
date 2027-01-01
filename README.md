# magaRAW · site

**https://rafamagsintl.github.io**: o portfólio das soluções magaRAW, ferramentas feitas para problemas reais e
para rodar sozinhas. Site estático (HTML, CSS e JavaScript), publicado pelo GitHub Pages.

## Páginas
| Arquivo | Página |
|---|---|
| `index.html` | Início: a estrela em caracteres, o nome grande e uma tela de cada programa (PT/EN) |
| `orbita.html` | Órbita: arquivos sempre iguais no Google Drive, no Linux e no Windows |
| `nauticobot.html` | NáuticoBot: avisa quando um produto dos grupos de promoção chega ao menor preço |
| `capivara.html` | Capivara (até 18/12/2026 "Lance a Lance"): treinador de xadrez a partir das partidas do Chess.com; telas com dados de exemplo, tiradas por `magaRAW/ferramentas/prints_capivara.py` |
| `radar.html` | Radar: mostra o que se repete nos vídeos de canais pequenos que foram muito vistos (telas com dados inventados) |
| `lance-a-lance.html` | Só redireciona para `capivara.html` (links antigos) |
| `privacy.html` | Política de privacidade da Órbita. O Google exige essa página para o login do Google Drive: **não apagar** |

## Outros arquivos
- `novo.css` e os scripts da página inicial: `ascii.js` (a estrela desenhada com caracteres, com a lente do
  cursor), `rastro.js` (o nome se desmancha em caracteres sob o mouse), `anima.js` (entradas e textos),
  `rolagem.js` (rolagem suave e ajuste do nome), `cursor.js` (cursor próprio) e `lingua.js` (português/inglês;
  o inglês fica em `data-en` no HTML). Sem biblioteca. As animações rodam mesmo com "reduzir movimento" ligado
  no sistema (decisão do dono).
- `pagina.css`: o que só as páginas de cada programa e a da privacidade têm (carrega depois do `novo.css`). Elas
  usam os mesmos scripts da inicial, menos a estrela e o rastro. Regras do visual em `magaRAW/DESIGN.md`, no workspace.
- `img/`: telas reais dos programas, com dados de exemplo. `star-mark.webp`: a estrela pequena do topo.
- `arquivo/`: arquivos fora de uso, guardados sem apagar.
- `og.jpg`: a prévia que aparece ao compartilhar o link. `favicon-*.png`, `apple-touch-icon.png`: ícones.

## Ver no computador
```bash
python -m http.server 8770
```
e abra http://localhost:8770.

## Publicar
Push na `main`: o GitHub Pages atualiza o site em cerca de 1 minuto. Ao mudar um `.css` ou um `.js`, aumente o
`?v=N` nos links das páginas; senão o navegador de quem já visitou continua com a versão antiga.

## Visual
Escuro (`#0b0812`), roxo `#7444ec`, laranja `#ff7a1a` nos destaques. Fontes Archivo larga (nome e títulos),
Instrument Sans (texto) e IBM Plex Mono (detalhes). Pouco texto, telas grandes numa moldura igual. As quatro soluções
com o mesmo peso e o mesmo tipo de selo laranja de estado (por convite, em teste, em uso); versão só na página de cada uma. Referências: noth.in (nome gigante, entradas) e sites com figura em ASCII.
