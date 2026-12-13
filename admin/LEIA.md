# Painel de admin da Lábia

Roda só no seu computador. Não vai pro ar e ninguém de fora alcança.

## Primeira vez

```
node admin/criar-senha.mjs
```

Digita seu e-mail e uma senha de 14+ caracteres. Só um hash fica salvo em `admin/.env.admin` (fora do Git). Pra trocar a senha, roda de novo.

## Abrir

```
node admin/servidor.mjs
```

Depois abre http://127.0.0.1:4877 no navegador. Pra fechar, Ctrl+C no terminal.

## O que dá pra fazer

- Resumo: usuários, novos, quem estudou hoje, planos, origem.
- Usuários: plano, status, XP, vidas, protetores, sequência, comissão (com extrato), nome, apelido, papel, bloquear.
- Trilhas, seções, unidades e lições: criar, editar, esconder trilha, apagar unidade/lição/exercício.
- Lição: cartões, exercícios, resposta certa e explicação.

Preço dos planos fica no Stripe, não aqui.

## Segurança

- Escuta só em 127.0.0.1, confere Host e Origem.
- Senha com scrypt; 5 erros trava 15 minutos.
- Sessão cai com 30 min parado ou 8 h no total; uma sessão por vez.
- Token anti-CSRF, cabeçalhos que bloqueiam iframe e script de fora.
- Só mexe nos campos de uma lista fixa; apagar pede digitar APAGAR.
- Tudo fica anotado em `admin/registro.log`.
- Testes das travas: `node admin/teste.mjs`.
