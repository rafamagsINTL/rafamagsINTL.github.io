# magaRAW · site

**https://rafamagsintl.github.io**: o portfólio das soluções magaRAW, ferramentas feitas para problemas reais e
para rodar sozinhas. Site estático (HTML, CSS e JavaScript), publicado pelo GitHub Pages.

## Páginas
| Arquivo | Página |
|---|---|
| `index.html` | Início: as soluções e como eu trabalho |
| `orbita.html` | Órbita: arquivos sempre iguais no Google Drive, no Linux e no Windows |
| `nauticobot.html` | NáuticoBot: avisa quando um produto dos grupos de promoção chega ao menor preço |
| `lance-a-lance.html` | Lance a Lance: analisa partidas do Chess.com com o Stockfish no navegador |
| `privacy.html` | Política de privacidade da Órbita. O Google exige essa página para o login do Google Drive: **não apagar** |

## Outros arquivos
- `style.css`: o visual de todas as páginas.
- `main.js`: mostra os blocos conforme entram na tela.
- `star3d.js`: a estrela 3D do topo (three.js, carregado de CDN). Sem WebGL, fica a imagem `star.webp` parada.
- `star.webp`, `star-mark.webp`: a estrela magaRAW (grande e pequena).
- `og.jpg`: a prévia que aparece ao compartilhar o link. `favicon-*.png`, `apple-touch-icon.png`: ícones.

## Ver no computador
```bash
python -m http.server 8770
```
e abra http://localhost:8770.

## Publicar
Push na `main`: o GitHub Pages atualiza o site em cerca de 1 minuto. Ao mudar `style.css` ou um `.js`, aumente o
`?v=N` nos links das páginas; senão o navegador de quem já visitou continua com a versão antiga.

## Marca
Fundo `#0b0812`; roxo `#8b5cf6` / `#a78bfa` / `#c4b5fd`; laranja `#ff7a1a` / `#ffa45c`. Fontes Space Grotesk
(títulos) e Inter (texto). Ícone: a estrela roxa de 4 pontas. Todas as soluções aparecem iguais, nenhuma em
destaque.
