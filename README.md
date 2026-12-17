# magaRAW · site

**https://rafamagsintl.github.io**: o portfólio das soluções magaRAW, ferramentas feitas para problemas reais e
para rodar sozinhas. Site estático (HTML, CSS e JavaScript), publicado pelo GitHub Pages.

## Páginas
| Arquivo | Página |
|---|---|
| `index.html` | Início: uma ficha curta de cada programa |
| `orbita.html` | Órbita: arquivos sempre iguais no Google Drive, no Linux e no Windows |
| `nauticobot.html` | NáuticoBot: avisa quando um produto dos grupos de promoção chega ao menor preço |
| `lance-a-lance.html` | Lance a Lance: analisa partidas do Chess.com com o Stockfish no navegador |
| `privacy.html` | Política de privacidade da Órbita. O Google exige essa página para o login do Google Drive: **não apagar** |

## Outros arquivos
- `style.css`: o visual de todas as páginas (regras em `magaRAW/DESIGN.md`, no workspace).
- `img/`: telas reais dos programas, com dados de exemplo.
- `star3d.js`: a estrela 3D do bloco "De onde vem o nome" (three.js, de CDN). Sem WebGL, ou com "reduzir
  movimento" ligado, fica a imagem `star.webp` parada. `star-mark.webp`: a estrela pequena do topo.
- `og.jpg`: a prévia que aparece ao compartilhar o link. `favicon-*.png`, `apple-touch-icon.png`: ícones.

## Ver no computador
```bash
python -m http.server 8770
```
e abra http://localhost:8770.

## Publicar
Push na `main`: o GitHub Pages atualiza o site em cerca de 1 minuto. Ao mudar `style.css` ou um `.js`, aumente o
`?v=N` nos links das páginas; senão o navegador de quem já visitou continua com a versão antiga.

## Visual
Ficha técnica: fundo branco, tinta `#1c1630`, roxo liso `#4b2bb3` nas faixas, laranja `#c94f00` só no resultado de
cada esquema. Fontes IBM Plex Sans Condensed (títulos) e IBM Plex Sans (texto). As três soluções com o mesmo peso.
