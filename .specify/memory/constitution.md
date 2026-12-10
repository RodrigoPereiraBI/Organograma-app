<!--
Sync Impact Report
- Version change: 2.1.0 → 2.2.0 (MINOR: principle III widened; editing moves into scope, feature 008)
- Modified: III. the source of truth is the loaded JSON plus the edits stored for it; views derive from applying
  the edits. Restrições Técnicas: editing is no longer out of scope; person edits happen in place in the detail
  panel (right), organization actions in the header
- Unchanged: IV. the graph stays read-only (no editing from the diagram)
- Previous: 2.1.0 added the Tailwind styling rule; 2.0.0 redefined principle II (persistência só local, feature 004)
- Removed sections: none
- Templates: plan/spec/tasks templates read the constitution at runtime; no edits needed
- Deferred TODOs: none
-->
# Orgchart Constitution

## Core Principles

### I. Angular Moderno sem NgRx

- A aplicação MUST usar Angular 21 com componentes standalone, signals e change detection zoneless.
- O estado MUST viver num service com signals. NgRx, ou outra store global, MUST NOT ser usado.
- Rationale: o estado resume-se ao JSON carregado, ao nó selecionado e à pesquisa.

### II. Frontend-Only

- A aplicação MUST correr inteira no browser: sem backend e sem autenticação.
- A persistência MUST ser só local, no browser do utilizador (ex.: `localStorage`). Os dados MUST NOT sair do
  computador, e o que se lê do armazenamento MUST ser validado como qualquer outro input.
- O JSON entra por upload de ficheiro, por texto colado ou pelo exemplo em `public/examples/`.

### III. JSON como Fonte Única da Verdade

- O JSON carregado e validado, mais as edições guardadas para ele (feature 008), MUST ser a fonte única da
  verdade. A tree, a pesquisa, o breadcrumb, o painel de detalhe e o grafo MUST derivar da árvore com as edições
  aplicadas (`applyEdits`), por exemplo através de índices e `computed`. As edições ficam à parte do JSON de
  origem e MUST NOT alterá-lo.
- As vistas MUST NOT manter cópias divergentes dos dados. A seleção é um único `selectedId`.
- O input do utilizador é uma fronteira de confiança. Um JSON inválido MUST ser rejeitado com uma
  mensagem clara e MUST NOT substituir a árvore que já estava carregada.

### IV. Grafo Só de Leitura

- O grafo Cytoscape MUST servir apenas para visualizar e clicar: tem zoom, pan, fit e seleção.
- Arrastar nós, editar a estrutura e guardar posições MUST NOT ser possível. As posições vêm
  sempre do layout.

### V. Dependências Justificadas

- Uma dependência de runtime nova, além de Angular, Material/CDK e Cytoscape, MUST ser
  justificada no `plan.md`: o que resolve e porque não basta código próprio.

### VI. Testes na Lógica Pura

- A lógica pura (validação, construção do índice, pesquisa/filtro e `path`) MUST ter testes Vitest.
- Os componentes testam-se de forma leve: um smoke test chega, sem suites exaustivas.

### VII. Spec e Plan Antes de Código

- Nenhuma feature MUST ser implementada antes de o `spec.md` e o `plan.md` estarem aprovados.
- Ciclo: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`.

## Restrições Técnicas

- Stack: Angular 21, Angular Material e CDK 21, Cytoscape 3.x, Tailwind CSS 4 e Vitest.
- Os estilos MUST usar maioritariamente as classes utilitárias do Tailwind, nos templates. CSS próprio (no
  componente ou em `styles.css`) só é usado quando o Tailwind não o permite (ex.: estilos do Cytoscape,
  overrides do Angular Material, seletores que o Tailwind não cobre) e MUST ter um comentário a dizer porquê.
  O preflight do Tailwind fica desligado para não alterar o Angular Material. Os estilos atuais passam para
  Tailwind quando o componente for alterado.
- O código MUST ser formatado com o Prettier, segundo o `.prettierrc` do repositório.
- A tree usa `mat-tree` com `childrenAccessor`. `FlatTreeControl` e `MatTreeFlattener`
  (deprecated) MUST NOT ser usados.
- Formatos de entrada: JSON aninhado (feature 001) e export JSON do draw.io (feature 003), ambos
  convertidos para a mesma árvore antes de chegar às vistas.
- A edição de uma pessoa MUST fazer-se no painel de detalhe (direito), com os campos editáveis no próprio sítio; as
  ações da organização ficam no cabeçalho. O grafo continua só de leitura (princípio IV).
- Fora de âmbito: virtual scroll.

## Fluxo de Trabalho

- Numeração sequencial das features (`001-…`, `002-…`), com uma spec por feature em `specs/`.
- Cada plan MUST incluir uma verificação de conformidade com esta constituição.
- Onde algo não estiver definido, escolhe-se a opção mais simples e assinala-se no plan.

## Governance

- Esta constituição prevalece sobre outras práticas do projeto.
- Alterações exigem a atualização deste ficheiro com o bump de versão (semver: MAJOR para remover
  ou redefinir um princípio, MINOR para acrescentar, PATCH para clarificar) e a data.
- Os reviews MUST verificar a conformidade. Qualquer complexidade extra MUST ser justificada no plan.
- Contexto de referência: `docs/handoff.md`.

**Version**: 2.2.0 | **Ratified**: 2026-12-04 | **Last Amended**: 2026-12-10
