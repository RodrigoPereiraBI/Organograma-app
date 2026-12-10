# Quickstart: validar a feature 009

## Testes

`npx ng test --watch=false`, a partir de `C:\repos\Organograma-app`. Os testes de `titleOf` estão em `org.spec.ts`
(modo nome, modo cargo, cargo vazio), e há um teste do store que verifica que `titleBy` é guardado e lido de novo.

## Cenários manuais

Correr `npm start` e carregar o exemplo.

1. **Cargo (US1)**: carregar em **Cargo**. As caixas do diagrama e as linhas da árvore passam a mostrar o cargo em
   destaque e o nome por baixo, ou ao lado na árvore. As iniciais não mudam.
2. **Zoom (FR-008)**: fazer zoom e arrastar o diagrama, e depois mudar o modo. O zoom, a posição e a pessoa selecionada
   ficam iguais.
3. **Painel (FR-003)**: selecionar uma pessoa. O painel de detalhe mostra o nome e o cargo como antes.
4. **Trocar de organização (FR-004)**: com duas organizações carregadas, mudar de organização. Continua em "Cargo".
5. **Sem cargo (FR-007)**: carregar um draw.io com várias pessoas no topo. A caixa "Organização" mostra o nome.
6. **Reabrir (FR-005)**: recarregar a página. Continua em "Cargo".
7. **Nomes (US2)**: carregar em **Nome**. Volta tudo ao normal.
