# Lábia: notas pra quem mexe no código

Decisões de produto e marca: `../00-ideia-base.md` (ler antes de propor marca, produto ou estratégia).

## Regras

- **Segurança:** XP, comissão (moedas), recompensas, permissões e assinatura são decididos no servidor. O app só envia a ação (resposta, id do item) e mostra o que o servidor devolveu. `src/features/auth/permissoes.ts` serve só para esconder interface.
- Nada de segredo em `VITE_*`. Sessão em cookie httpOnly; nunca token em localStorage.
- Proibido `dangerouslySetInnerHTML` e `innerHTML` (o lint barra).
- Toda resposta de API passa por um schema de `src/schemas` via `src/services/http/apiClient.ts`.
- Não adicionar dependência sem uso real. TanStack Query, Zustand e Capacitor entram quando houver backend/app.

## Página inicial

- Aparência e comportamento devem continuar idênticos. O CSS veio do site antigo e é desktop-first; código novo é mobile-first.
- Componentes só escrevem classes de marcação (`revela`, `fase`, `demo`, `cena-viva`); `Landing.tsx` define quando cada uma acende (`useClassesAoRolar`).
- Nunca animar em CSS um elemento SVG que tem atributo `transform`; envolva num `<g>`.
- Textos em `src/features/landing/conteudo.ts`.

## Escrita

Português do Brasil, informal. Sem travessão, sem " · ", sem emoji.

## Antes de entregar

`npm run check` tem que passar.
