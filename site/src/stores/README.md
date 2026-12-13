# stores

Vazio de propósito.

Hoje não existe estado compartilhado entre telas: a página inicial guarda o pouco que precisa dentro dos próprios componentes. Por isso o Zustand ainda não foi instalado.

Quando entrar, a regra é:

- **Dado que vem do servidor** (progresso, XP, comissão, ranking, loja) vai para o **TanStack Query**, não para uma store. Ele cuida de cache, recarregar e erro.
- **Estado só da interface e que várias telas usam** (som ligado, tema, rascunho de lição) vai para uma store aqui, com **Zustand**.
- Store nunca guarda token, senha nem dado que o servidor precisa conferir. Saldo e XP numa store são só cópia para mostrar na tela.

Ver ARCHITECTURE.md, seção Estado.
