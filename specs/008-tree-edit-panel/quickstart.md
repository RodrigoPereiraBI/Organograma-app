# Quickstart: validar a feature 008

## Pré-requisitos

- `npm install`, depois `npm start` (http://localhost:4200).
- Testes: `npx ng test --watch=false`, a partir de `C:\repos\Organograma-app` (com o "C" em maiúscula).

## Testes automáticos

`edits.spec.ts` cobre o `applyEdits` em todas as regras do research R3: acrescentar, mover, remover com `reassign`
e com `cascade`, campos, categoria, chefia em falta, ciclo, pessoa que saiu do ficheiro e idempotência. Cobre
também `validBosses`, `validateDraft`, a conversão do rascunho e `readEdits`. `companies.spec.ts` e
`org.store.spec.ts` cobrem o `upsert`, que mantém as edições, e o descartar.

## Cenários manuais

Carregar `public/examples/sample-org.json`.

1. **Painel (FR-001/FR-004)**: selecionar uma pessoa; o painel de detalhe tem Editar, Acrescentar subordinado, Mudar
   chefia e Remover, e o cabeçalho tem Categoria, Descarregar e Descartar. Editar torna os campos do painel editáveis
   no próprio sítio; Guardar volta à leitura com os valores novos.
2. **Acrescentar (US1)**: selecionar o Rui Costa, escolher Acrescentar subordinado, escrever "Carla Mendes",
   "Analista" e guardar. A Carla aparece no fim da equipa do Rui, na árvore e no diagrama. Guardar sem nome não é
   possível.
3. **Editar (US2)**: editar a Carla, pôr o email "carla@" e confirmar que aparece o erro. Corrigir para
   "carla@exemplo.pt", acrescentar o cliente "ACME" e guardar. O painel de detalhe mostra o email clicável, e a
   pesquisa por "ACME" encontra a Carla.
4. **Categoria (US2)**: mudar a categoria para "Consultoria". O menu de organizações passa a mostrar o grupo
   "Consultoria".
5. **Remover com equipa (US3)**: remover a Marta Reis (que tem 2 subordinados) e escolher "Passar para Rui Costa".
   O João e a Inês passam a estar por baixo do Rui. Repetir noutra pessoa com "Remover tudo": a equipa desaparece.
   Na raiz, Remover não está disponível.
6. **Mudar chefia (US4)**: mudar o Rui de chefia. A lista não tem o próprio Rui, a equipa dele, nem a Ana (a chefia
   atual).
7. **Recarregar a página (FR-012)**: tudo continua lá.
8. **Recarregar o ficheiro (FR-014)**: voltar a carregar `sample-org.json`. As edições continuam aplicadas.
   Carregar uma versão do ficheiro sem o Rui: a Carla vai para baixo da Ana e aparece um aviso.
9. **Descarregar (FR-015)**: descarregar e abrir `sample-org.json` num browser sem dados (janela anónima). A árvore é
   igual.
10. **Descartar (FR-016)**: descartar as edições. A árvore volta ao ficheiro original e os avisos das edições
    desaparecem.
