# Feature Specification: Filtros na árvore e entre organizações

**Feature Branch**: `011-tree-filters`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "005: Filtros na árvore e entre organizações. Permitir filtrar o organograma por critérios como cargo, organização e categoria da organização. O filtro deve funcionar dentro do diagrama de uma organização (realçando ou mostrando só os nós correspondentes, mantendo o caminho hierárquico) e também de forma independente da organização, devolvendo uma lista de pessoas de várias organizações. O resultado filtrado serve de base à exportação."

## Contexto

O que já existe:

- **Pesquisa** (features 001, 004 e 010): um texto livre que procura por nome, cargo, cliente e nome de
  organização. Na organização aberta, a árvore da esquerda mostra só as pessoas encontradas e os seus chefes, e o
  diagrama esbate as restantes. As outras organizações aparecem numa lista "Noutras empresas", limitada a 50.
- **Filtro de categoria no menu de organizações** (feature 007): agrupa e filtra as organizações no seletor.

O que falta e esta feature acrescenta: critérios de filtro explícitos (cargo, organização, categoria), que se
combinam entre si, e uma lista completa das pessoas que correspondem em todas as organizações, que servirá de base
à exportação (feature "006: Exportação" do utilizador, ainda por especificar).

## Clarifications

### Session 2026-12-10

- Q: Onde fica a lista de pessoas de todas as organizações? → A: numa vista "Lista" no lugar do diagrama, com um
  interruptor "Diagrama / Lista" (opção A).
- Q: Como se relaciona a Categoria do filtro com o filtro de categoria do menu de organizações? → A: passa a haver
  um só controlo; o filtro de categoria sai do menu e passa para os novos filtros (opção A).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Filtrar a árvore de uma organização sem perder a hierarquia (Priority: P2)

Tenho uma organização aberta. Escrevo "diretor" no critério Cargo. O diagrama esbate todas as pessoas cujo cargo
não contém "diretor", mas os diretores e a cadeia de chefias até ao topo continuam bem visíveis. A árvore da
esquerda mostra só os diretores e os seus chefes.

**Why this priority**: é o uso mais frequente: ver uma parte da estrutura sem a perder de vista.

**Independent Test**: abrir uma organização, filtrar por um cargo e confirmar o que fica esbatido no diagrama e o
que fica na árvore.

**Acceptance Scenarios**:

1. **Given** uma organização aberta, **When** filtro por Cargo "diretor", **Then** no diagrama as pessoas com
   "diretor" no cargo e todos os seus antecessores ficam com o aspeto normal, e as outras ficam esbatidas.
2. **Given** o mesmo filtro, **When** olho para a árvore da esquerda, **Then** vejo só as pessoas correspondentes e
   os seus antecessores, pela ordem da hierarquia; os subordinados que não correspondem não aparecem.
3. **Given** um filtro ativo, **When** clico numa pessoa esbatida no diagrama, **Then** ela é selecionada e o painel
   de detalhes mostra-a, como hoje.
4. **Given** um filtro que exclui a organização aberta (por organização ou por categoria), **When** olho para o
   diagrama, **Then** todas as pessoas ficam esbatidas e a árvore mostra "Nenhuma pessoa corresponde aos filtros".

---

### User Story 2 - Filtrar pessoas em todas as organizações (Priority: P2)

Quero todos os diretores das organizações da categoria "Banca". Escolho a categoria "Banca" e escrevo "diretor" em
Cargo. Mudo para a vista "Lista" e obtenho uma tabela com cada pessoa que corresponde, com o cargo, a organização e a categoria. Um clique numa
linha abre essa organização com a pessoa selecionada e centrada.

**Why this priority**: responde a perguntas transversais que hoje obrigam a abrir organização a organização.

**Independent Test**: carregar duas ou mais organizações com categorias, aplicar categoria + cargo e conferir a
lista contra os dados.

**Acceptance Scenarios**:

1. **Given** várias organizações carregadas e a vista "Lista", **When** filtro por categoria "Banca" e Cargo "diretor", **Then** a
   lista mostra todas as pessoas com "diretor" no cargo nas organizações da categoria "Banca", e nenhuma outra.
2. **Given** a lista, **When** a leio, **Then** cada linha mostra nome, cargo, organização e categoria, e o topo
   mostra o total ("12 pessoas em 3 organizações").
3. **Given** a lista, **When** escolho uma linha, **Then** a aplicação abre essa organização e seleciona e centra a
   pessoa, como um resultado da pesquisa global (feature 010).
4. **Given** um filtro só por Organização (uma ou mais), **When** vejo a lista, **Then** ela tem todas as pessoas
   dessas organizações.
5. **Given** filtros sem nenhuma correspondência, **When** vejo a lista, **Then** aparece "Nenhuma pessoa
   corresponde aos filtros".
6. **Given** a vista "Lista", **When** escolho uma linha, **Then** a aplicação volta à vista "Diagrama" para mostrar
   a pessoa.
7. **Given** nenhum filtro nem pesquisa, **When** abro a vista "Lista", **Then** ela mostra todas as pessoas de
   todas as organizações.

---

### User Story 3 - Limpar os filtros num só clique (Priority: P3)

Com vários critérios ativos, carrego em "Limpar filtros" e tudo volta ao normal: nenhum nó esbatido, a árvore
completa e a lista sem filtro.

**Why this priority**: conveniência; sem ela, cada critério tem de ser apagado à mão.

**Independent Test**: ativar os três critérios, carregar em "Limpar filtros" e confirmar o estado inicial.

**Acceptance Scenarios**:

1. **Given** filtros ativos, **When** carrego em "Limpar filtros", **Then** todos os critérios ficam vazios e o
   diagrama, a árvore e a lista deixam de estar filtrados.
2. **Given** nenhum filtro ativo, **When** olho para os filtros, **Then** "Limpar filtros" não está disponível.
3. **Given** filtros ativos e um texto na pesquisa, **When** carrego em "Limpar filtros", **Then** a pesquisa fica
   como estava (limpar os filtros não apaga a pesquisa).

---

### Edge Cases

- **Pessoa sem cargo:** nunca corresponde a um critério de Cargo preenchido.
- **Organização sem categoria:** nunca corresponde a um critério de Categoria; aparece a opção "Sem categoria" para
  as encontrar, como no menu de organizações.
- **Nenhuma organização com categoria:** o critério Categoria não aparece.
- **Só uma organização carregada:** os critérios Organização e Categoria continuam disponíveis, mas pouco úteis.
- **Filtros e pesquisa ao mesmo tempo:** uma pessoa tem de corresponder às duas coisas para ficar realçada, na
  árvore e na lista.
- **Raiz virtual "Organização" (draw.io):** não tem cargo; é antecessora de todos e fica visível como caminho
  hierárquico, mas nunca conta como correspondência.
- **Edições (feature 008):** os filtros trabalham sobre os dados já com as edições aplicadas.
- **Organização com muitas pessoas:** a lista entre organizações não tem limite de 50; mostra o conjunto completo,
  porque é a base da exportação.
- **Organização aberta fora das categorias escolhidas:** continua aberta e listada no menu, para não desaparecer
  do seletor enquanto está no ecrã.
- **Pessoa selecionada que deixa de corresponder:** continua selecionada e o painel de detalhes continua aberto.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: O sistema MUST oferecer pelo menos três critérios: Cargo (texto livre, "contém", sem distinguir
  maiúsculas), Organização (uma ou mais das organizações carregadas) e Categoria (uma ou mais categorias
  existentes, mais "Sem categoria").
- **FR-002**: Os critérios preenchidos MUST combinar-se com E; dentro de Organização ou de Categoria, os valores
  escolhidos combinam-se com OU. Um critério vazio não restringe nada.
- **FR-003**: Na organização aberta, o diagrama MUST esbater as pessoas que não correspondem e MUST manter com
  aspeto normal as que correspondem e todos os seus antecessores até ao topo.
- **FR-004**: Na organização aberta, a árvore da esquerda MUST mostrar só as pessoas correspondentes e os seus
  antecessores, pela hierarquia. Os subordinados de uma pessoa correspondente só aparecem se também corresponderem.
- **FR-005**: O sistema MUST oferecer uma vista "Lista", no lugar do diagrama, alternada com ele por um
  interruptor "Diagrama / Lista". A lista mostra as pessoas correspondentes em todas as organizações carregadas,
  com nome, cargo, organização e categoria, e o total de pessoas e de organizações. A árvore da esquerda e o
  painel de detalhes continuam como estão.
- **FR-006**: Escolher uma linha da lista MUST voltar à vista "Diagrama", abrir a organização dessa pessoa e
  selecioná-la e centrá-la, com o mesmo comportamento da pesquisa global (feature 010).
- **FR-007**: A lista MUST conter o conjunto completo, sem limite de resultados.
- **FR-008**: O conjunto filtrado (pessoas, com a organização e a categoria de cada uma) MUST ficar disponível como
  um resultado único que uma futura exportação possa usar. Esta feature não exporta nada.
- **FR-009**: Uma ação "Limpar filtros" MUST esvaziar todos os critérios num só clique, sem mexer na pesquisa, e
  só MUST estar disponível quando há pelo menos um critério ativo.
- **FR-010**: Os filtros MUST combinar-se com a pesquisa: com os dois ativos, só conta quem corresponde a ambos.
- **FR-011**: MUST existir um só controlo de categoria: o critério Categoria destes filtros substitui o filtro
  "Categoria" do menu de organizações (feature 007). O menu continua a agrupar as organizações por categoria e
  mostra só as das categorias escolhidas. Escolher uma categoria MUST NOT trocar a organização aberta: se ela não
  for dessa categoria, fica toda esbatida (User Story 1, cenário 4).
- **FR-012**: Os critérios MUST manter-se ao trocar de organização e MUST NOT ser guardados entre sessões.
- **FR-013**: Os filtros MUST NOT alterar os dados nem as edições guardadas.

### Key Entities

- **Critérios de filtro**: o texto de Cargo, as organizações escolhidas e as categorias escolhidas. Vivem só
  durante a sessão.
- **Conjunto filtrado**: as pessoas de todas as organizações que correspondem aos critérios e à pesquisa, cada uma
  com a sua organização e categoria. É o que a lista mostra e o que a exportação usará.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Com 10 organizações de 300 pessoas cada, a lista e o diagrama atualizam-se em menos de 1 segundo
  depois de mudar um critério.
- **SC-002**: Encontrar "todos os diretores das organizações da categoria X" leva no máximo 3 ações (escolher a
  categoria, escrever o cargo, ver a lista).
- **SC-003**: Em 100% dos casos, cada pessoa realçada no diagrama tem toda a sua cadeia de chefias visível até ao
  topo.
- **SC-004**: O total da lista coincide sempre com a contagem feita à mão nos dados de teste.
- **SC-005**: Um só clique repõe a vista sem filtros.

## Assumptions

- "Esbater" (FR-005 do pedido) aplica-se ao diagrama, como a pesquisa já faz. Na árvore da esquerda, as pessoas
  que não correspondem são escondidas e ficam só os antecessores, como pede o FR-002 do pedido e como a pesquisa já
  faz.
- Ao contrário da pesquisa, um filtro não mostra os subordinados de quem corresponde: "todos os diretores" deve
  mostrar diretores, não as suas equipas inteiras.
- O critério Cargo é texto livre e "contém", porque os cargos são escritos de muitas formas ("Diretor",
  "Diretora Financeira", "Director of Data"); uma lista fechada de cargos não serviria o exemplo "todos os
  diretores". Os acentos contam, como na pesquisa.
- Organização e Categoria escolhem-se de listas feitas a partir das organizações carregadas.
- A exportação em si fica para a feature de exportação. "006" é a numeração do utilizador; na pasta `specs/` o
  número 006 já foi usado por uma feature abandonada.
- Fora de âmbito: filtrar por telefone, email, clientes ou campos livres, guardar filtros com nome, e filtros no
  diagrama ao nível das ligações.
