# Research: Título do nó: nome ou cargo

Não há `NEEDS CLARIFICATION`.

## R1. Onde vive a preferência

- **Decision**: no `OrgStore`, como `titleBy = signal<'name' | 'role'>`, lido de `localStorage['orgchart.title']` ao
  arrancar (um valor que não seja `'role'` conta como `'name'`) e guardado num `effect`.
- **Rationale**: a árvore e o diagrama leem a mesma preferência, e o store é o sítio do estado partilhado (princípio I).
  O padrão do `localStorage` é o mesmo do "Empilhar subordinados" (`orgchart.stack`). Não entra em `companies`, porque
  é uma preferência do utilizador, não um dado da organização.
- **Alternatives considered**: um signal local no `org-graph`, como o `stack`, não chega à árvore.

## R2. Uma função pura decide título e texto secundário

- **Decision**: `titleOf(n, mode)` em `org.ts` devolve `{ title, sub }`. Com `'role'` e um cargo não vazio, devolve
  `{ title: role, sub: name }`; nos outros casos, devolve `{ title: name, sub: role }` (FR-007).
- **Rationale**: a árvore e o diagrama aplicam a mesma regra, e fica uma regra só, com teste (princípio VI).

## R3. Diagrama: trocar as imagens sem refazer o layout

- **Decision**:
  - `nodeCard(title, sub, avatarName)` passa a receber o nome para as iniciais à parte (as iniciais são sempre as do
    nome);
  - `toElements(root, mode)` usa `titleOf`;
  - quando o modo muda, um `effect` próprio no `org-graph` faz `n.data('image', …)` em cada nó, sem remover elementos
    nem correr o layout;
  - o effect que reconstrói o grafo lê o modo com `untracked`.
- **Rationale**: o FR-008 pede que o zoom, a posição e a seleção não mudem. Reconstruir faria `fit`.
- **Alternatives considered**: reconstruir tudo é mais simples, mas faz reset ao zoom.

## R4. Controlo

- **Decision**: um `mat-button-toggle-group` "Título" com dois botões, **Nome** e **Cargo**, junto a "Empilhar
  subordinados" e "Enquadrar".
- **Rationale**: mostra os dois estados e qual está ativo (FR-001), muda-se com um clique e já é acessível (é um
  `radiogroup`). É do Angular Material, que já está instalado, por isso não há dependência nova (princípio V).
- **Alternatives considered**: um único botão que alterna mostra só um estado de cada vez, e o FR-001 pede os dois
  visíveis.

## R5. Árvore

- **Decision**: no `org-tree`, o primeiro `<span>` (em destaque) mostra `titleOf(node, mode).title` e o segundo
  (cinzento) mostra `.sub`. Os dois continuam a passar pelo `hl()`, por isso a pesquisa realça em qualquer um deles. O
  tooltip ("Nome", "Cargo", "Clientes") não muda.
