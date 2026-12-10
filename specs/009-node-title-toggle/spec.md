# Feature Specification: Título do nó: nome ou cargo

**Feature Branch**: `009-node-title-toggle`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "003: Toggle do título do nó (nome / cargo). Adicionar um toggle global que define o que aparece como título em cada nó do organograma: o nome da pessoa ou o cargo. A escolha aplica-se a todos os nós do diagrama visível e mantém-se ao trocar de organização."

## Contexto

Hoje cada caixa do diagrama mostra o nome da pessoa em destaque (o título) e o cargo por baixo, mais discreto. Para
perceber a estrutura de uma organização (que funções existem e quem reporta a quem), o utilizador quer poder pôr o
cargo em destaque em todas as caixas de uma vez, e voltar aos nomes com um clique.

## Clarifications

### Session 2026-12-10

- Q: A preferência mantém-se entre sessões? → A: sim, fica guardada neste browser (opção A).
- Q: A árvore do painel esquerdo também muda? → A: sim, o diagrama e a árvore (opção B).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver a organização pelos cargos (Priority: P2)

O utilizador muda o toggle para "Cargo". Todas as caixas do diagrama e todas as linhas da árvore passam a ter o cargo
como título. Ao trocar de
organização, o diagrama da nova organização também aparece pelos cargos.

**Why this priority**: ajuda a ler a estrutura, mas a aplicação já funciona sem isto.

**Independent Test**: com o toggle em "Cargo", abrir duas organizações diferentes. Em ambas, todas as caixas mostram o
cargo como título.

**Acceptance Scenarios**:

1. **Given** o toggle em "Nome", **When** o utilizador o muda para "Cargo", **Then** todas as caixas do diagrama passam a
   mostrar o cargo como título, e o nome passa a ser o texto secundário da caixa. A árvore muda da mesma forma.
4. **Given** o toggle em "Cargo", **When** o utilizador fecha e volta a abrir a aplicação, **Then** o modo continua em
   "Cargo".
2. **Given** o toggle em "Cargo", **When** o utilizador abre outra organização, **Then** todas as caixas dessa
   organização mostram o cargo como título.
3. **Given** o toggle em "Cargo", **When** o utilizador seleciona uma pessoa, **Then** o painel de detalhe mostra o nome
   e o cargo, como sempre.

---

### User Story 2 - Voltar aos nomes com um clique (Priority: P2)

Com o toggle em "Cargo", o utilizador carrega uma vez e o diagrama volta a ter os nomes como título.

**Why this priority**: sem isto, o toggle seria uma porta sem volta. É a mesma prioridade da US1, porque as duas são o
mesmo controlo.

**Independent Test**: mudar para "Cargo" e depois, com um clique, voltar para "Nome". As caixas mostram o nome como
título.

**Acceptance Scenarios**:

1. **Given** o toggle em "Cargo", **When** o utilizador carrega uma vez no toggle, **Then** todas as caixas voltam a
   mostrar o nome como título.

---

### Edge Cases

- **Pessoa sem cargo** (por exemplo, a caixa "Organização" do draw.io, ou um cargo vazio): em modo "Cargo", a caixa
  mostra o nome como título, para nunca ficar uma caixa sem título.
- **Cargos repetidos** (várias pessoas com o mesmo cargo, ex.: "Developer"): cada caixa mostra o seu cargo; o nome,
  como texto secundário, distingue-as.
- **Cargos longos**: são cortados com "…" como os nomes longos hoje.
- **Organização editada** (feature 008): a caixa mostra o cargo editado.
- **Sem organização carregada**: o toggle não aparece (ou fica inativo), porque não há diagrama.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tem de haver um toggle global com dois estados, "Nome" e "Cargo". O estado atual tem de ser visível e
  mudar de estado tem de bastar um clique.
- **FR-002**: Com "Nome", cada caixa do diagrama mostra o nome como título e o cargo como texto secundário, como hoje.
  Com "Cargo", mostra o cargo como título e o nome como texto secundário.
- **FR-003**: O valor que não está no título tem de continuar visível no painel de detalhe. O painel de detalhe não
  muda com o toggle.
- **FR-004**: A escolha aplica-se a todas as caixas do diagrama da organização aberta, e mantém-se ao trocar de
  organização.
- **FR-005**: A preferência fica guardada neste browser e mantém-se entre sessões: ao voltar a abrir a aplicação, o
  modo é o último escolhido.
- **FR-006**: O toggle aplica-se também à árvore do painel esquerdo: em modo "Cargo", cada linha mostra o cargo em
  destaque e o nome como texto secundário (o mesmo lugar e estilo que o cargo tem hoje). Uma linha sem cargo mostra
  o nome em destaque.
- **FR-007**: Uma pessoa sem cargo mostra o nome como título, também em modo "Cargo".
- **FR-008**: Mudar o toggle não altera a seleção, a pesquisa, o zoom nem a posição do diagrama.

### Key Entities *(include if feature involves data)*

- **Preferência de título**: "Nome" ou "Cargo". É uma preferência do utilizador neste browser, não um dado da
  organização: não entra no ficheiro nem no ficheiro descarregado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Mudar de "Nome" para "Cargo", ou de volta, custa 1 clique e todas as caixas mudam em menos de 1 segundo,
  numa organização com 200 pessoas.
- **SC-002**: Em modo "Cargo", 100% das caixas com cargo mostram o cargo como título, e 100% das caixas sem cargo
  mostram o nome.
- **SC-003**: Em 100% das trocas de organização e das reaberturas da aplicação, o modo escolhido mantém-se.
- **SC-004**: Em ambos os modos, o painel de detalhe mostra sempre o nome e o cargo da pessoa selecionada.

## Assumptions

- "Título" é o texto em destaque na caixa. O outro valor não desaparece da caixa: passa a ser o texto secundário (os
  dois trocam de lugar).
- O círculo com as iniciais mantém as iniciais do nome da pessoa, nos dois modos.
- O toggle fica junto aos controlos do diagrama que já existem ("Empilhar subordinados", "Enquadrar").
- A pesquisa continua a procurar por nome, cargo e cliente, como hoje, nos dois modos.
- O modo começa em "Nome" na primeira utilização. Um valor guardado inválido conta como "Nome".
- Na árvore, a pesquisa continua a realçar o texto encontrado, esteja ele no título ou no texto secundário.
