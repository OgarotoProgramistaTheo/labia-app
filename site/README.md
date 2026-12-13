# Lábia (site)

Site e futuro app da Lábia: aprende a vender e a criar com IA jogando.

## Rodar

Precisa de Node 22 ou mais novo.

```
npm install
npm run dev        # http://localhost:5510
npm run build      # gera dist/
npm run preview    # serve o build em http://localhost:5511
```

## Checagens

```
npm run check      # typecheck + lint + formatação + testes + build
```

Separados: `typecheck`, `lint`, `lint:fix`, `format`, `format:check`, `test`, `test:watch`.

## Stack

React 19, Vite 8, TypeScript estrito, Tailwind 4 (só tokens e utilitários, sem reset), React Router 8, Zod 4, PWA (vite-plugin-pwa), Vitest + Testing Library, ESLint + Prettier.

## Variáveis de ambiente

Copie `.env.example` para `.env.local`. Tudo com prefixo `VITE_` é público (vai no JavaScript do navegador): segredo nunca entra aí.

## Pastas

- `src/app`: inicialização (classes do body, tela de carregamento)
- `src/components`: peças reutilizáveis (`brand`, `ui`)
- `src/features`: cada área do produto (`landing`, `auth`)
- `src/pages`, `src/layouts`, `src/routes`: telas e rotas
- `src/schemas`: contratos zod do domínio (usuário, catálogo, progresso, economia, ranking, conquistas, assinatura, IA)
- `src/services`: API e registro de erros
- `src/hooks`, `src/utils`, `src/config`, `src/types`, `src/styles`, `src/tests`
- `src/stores`, `src/assets`: vazios por enquanto (ver README de cada um)

O site estático antigo está guardado em `../arquivo/site-estatico-2026-12-07/`.
