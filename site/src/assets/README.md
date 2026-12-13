# assets

Arquivos que o código importa (`import foto from '@/assets/foto.webp'`). O Vite coloca um hash no nome e o navegador guarda em cache para sempre.

O que já existe e onde:

- **Papo, personagens e ícones**: desenhados em SVG dentro de `src/components/brand/PapoSprite.tsx` (um só `<svg>` com `<symbol>`s, usados com `<use href="#...">`). Fica tudo no HTML, sem requisição extra.
- **Ícones do app e favicon**: `public/icons/` (precisam de endereço fixo para o manifest do PWA).
- **Fontes**: pacotes `@fontsource` (Fredoka e Nunito Sans), servidas pelo próprio site.
- **Originais da marca**: `../marca/` (fora do site, não vão para o build).

Antes de colocar imagem aqui: use WebP ou AVIF, no tamanho em que ela aparece, e com `width`/`height` no `<img>` para a página não pular.
