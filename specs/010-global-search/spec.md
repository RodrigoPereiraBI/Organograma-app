# Feature Specification: Pesquisa global entre organizações

**Feature Branch**: `010-global-search`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "004: Pesquisa global entre organizações. Alargar a pesquisa, que hoje funciona só por nome e cargo dentro da organização aberta, para pesquisar também por organização e em todas as organizações ao mesmo tempo. Ao escolher um resultado de outra organização, a aplicação abre o diagrama dessa organização e leva o utilizador diretamente ao nó encontrado, destacado. Exemplo: estou no diagrama da Vodafone, pesquiso "Sérgio Pinheiro" e sou levado ao nó dele na organização onde estiver."

## Contexto

O que já existe (feature 004, "Multi-empresa"): a pesquisa procura por nome, cargo e cliente na organização aberta,
que é filtrada na árvore, e também em todas as outras organizações carregadas. Os resultados das outras aparecem
numa secção "Noutras empresas", cada um com o nome da organização, e um clique abre essa organização e seleciona a
pessoa.

O que falta e esta feature acrescenta:

- encontrar uma organização pelo seu nome;
- poder restringir a pesquisa à organização atual;
- garantir que, ao abrir um resultado de outra organização, o nó fica centrado e destacado no diagrama, mesmo que
  essa organização esteja escondida pelo filtro de categoria.

## Clarifications

### Session 2026-12-10

- Q: O que aparece quando o texto corresponde ao nome de uma organização? → A: a organização aparece como um
  resultado, e escolhê-lo abre-a (opção A).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Encontrar uma pessoa sem saber em que organização está (Priority: P2)

Estou na organização A. Escrevo o nome de uma pessoa que está na organização B. O resultado aparece com a indicação
"B". Escolho-o: a aplicação abre a B, centra o diagrama nessa pessoa e destaca-a, e o painel de detalhes mostra-a.

**Why this priority**: é o caso do exemplo (Sérgio Pinheiro). Já funciona em parte; esta história fecha as falhas.

**Independent Test**: com duas organizações carregadas, pesquisar a partir da A uma pessoa que só existe na B e
escolher o resultado.

**Acceptance Scenarios**:

1. **Given** estou na organização A e a pessoa "Sérgio Pinheiro" só existe na B, **When** pesquiso "Sérgio" e escolho
   o resultado, **Then** a organização aberta passa a ser a B, a pessoa fica selecionada, destacada e centrada no
   diagrama, e o painel de detalhes mostra-a.
2. **Given** o filtro de categoria esconde a organização B, **When** escolho um resultado da B, **Then** a B abre na
   mesma, e o filtro de categoria volta a "Todas" para que o seletor mostre a organização aberta.
3. **Given** a mesma pessoa (mesmo nome) existe em duas organizações, **When** pesquiso o nome, **Then** aparecem
   dois resultados, cada um com a sua organização.
4. **Given** escolhi um resultado de outra organização, **When** a B abre, **Then** o texto da pesquisa mantém-se e
   a árvore da B aparece filtrada por ele.

---

### User Story 2 - Pesquisar por nome de organização ou por cargo em todas as organizações (Priority: P2)

Escrevo parte do nome de uma organização, por exemplo "Voda", e ela aparece nos resultados. Escrevo um cargo, por
exemplo "CFO", e vejo os CFO de todas as organizações, cada um com a sua organização.

**Why this priority**: permite chegar a uma organização sem passar pelo seletor, e comparar cargos entre
organizações.

**Independent Test**: com três organizações carregadas, pesquisar parte do nome de uma delas, e depois um cargo
que existe em várias.

**Acceptance Scenarios**:

1. **Given** uma organização chamada "Vodafone", **When** pesquiso "voda", **Then** a organização "Vodafone"
   aparece como um resultado próprio, antes das pessoas; escolhê-lo abre a Vodafone, sem nenhuma pessoa
   selecionada. As pessoas da Vodafone só aparecem se elas próprias corresponderem à pesquisa.
2. **Given** "CFO" existe em três organizações, **When** pesquiso "cfo", **Then** aparecem os três, cada um com a sua
   organização, e os da organização aberta continuam na árvore filtrada.
3. **Given** a pesquisa não corresponde a nada em nenhuma organização, **When** termino de escrever, **Then** vejo
   "Sem resultados".

---

### User Story 3 - Restringir a pesquisa à organização atual (Priority: P3)

Quando só me interessa a organização aberta, escolho o âmbito "Organização atual" e os resultados das outras
organizações deixam de aparecer. Com "Todas as organizações", voltam.

**Why this priority**: útil com muitas organizações carregadas, mas não impede ninguém de encontrar o que procura.

**Independent Test**: com duas organizações carregadas, pesquisar um cargo que existe nas duas e alternar o âmbito.

**Acceptance Scenarios**:

1. **Given** o âmbito "Organização atual", **When** pesquiso "cfo", **Then** só a árvore da organização aberta é
   filtrada e não aparece nenhum resultado de outras organizações.
2. **Given** o âmbito "Todas as organizações", **When** pesquiso o mesmo, **Then** os resultados das outras
   organizações voltam a aparecer, cada um com a sua organização.
3. **Given** escolhi um âmbito, **When** troco de organização ou reabro a aplicação, **Then** o âmbito escolhido
   mantém-se.

---

### Edge Cases

- **Nome da organização aberta corresponde**: com o âmbito "Todas", a organização aberta também aparece como
  resultado; escolhê-la só limpa a seleção. Com o âmbito "Organização atual" não aparecem resultados de
  organização.
- **Só uma organização carregada**: o âmbito não muda nada; a escolha continua visível mas sem efeito.
- **Nenhuma organização carregada**: a pesquisa não mostra resultados, como hoje.
- **Muitos resultados noutras organizações**: a lista mostra no máximo 50, como hoje, e indica que há mais e que
  convém refinar a pesquisa.
- **Edição por guardar**: escolher um resultado de outra organização com uma edição por guardar pede confirmação,
  como já acontece ao trocar de organização (feature 008).
- **Pessoas acrescentadas ou editadas na aplicação**: são encontradas com os dados editados, como hoje.
- **Maiúsculas e acentos**: a pesquisa ignora maiúsculas, como hoje. Acentos continuam a contar ("Sergio" não
  encontra "Sérgio"), como hoje.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: A pesquisa MUST procurar por nome da pessoa, cargo, cliente (como hoje) e também por nome da
  organização.
- **FR-002**: O utilizador MUST poder escolher o âmbito da pesquisa: "Todas as organizações" (por omissão) ou
  "Organização atual".
- **FR-003**: Com o âmbito "Organização atual", a pesquisa MUST NOT mostrar resultados de outras organizações.
- **FR-004**: O âmbito escolhido MUST manter-se ao trocar de organização e ao reabrir a aplicação neste browser.
- **FR-005**: Cada resultado de outra organização MUST indicar a organização a que pertence.
- **FR-006**: Escolher um resultado de outra organização MUST abrir essa organização, selecionar o nó, destacá-lo e
  centrá-lo no diagrama, e mostrá-lo no painel de detalhes.
- **FR-007**: Se o filtro de categoria esconder a organização do resultado escolhido, o filtro MUST voltar a
  "Todas".
- **FR-008**: Quando o texto corresponde ao nome de uma organização, essa organização MUST aparecer como um
  resultado próprio, antes dos resultados de pessoas. Escolhê-lo abre a organização, sem pessoa selecionada.
  Corresponder ao nome da organização não faz aparecer todas as suas pessoas.
- **FR-009**: A pesquisa em todas as organizações MUST ignorar o filtro de categoria: procura em todas as
  organizações carregadas.
- **FR-010**: Quando há mais de 50 resultados noutras organizações, a lista MUST indicar que há mais.

### Key Entities

- **Âmbito da pesquisa**: "Todas as organizações" ou "Organização atual". É uma preferência deste browser, não faz
  parte dos dados de nenhuma organização.
- **Resultado de pessoa**: uma pessoa encontrada fora da organização aberta, com a indicação da organização a que
  pertence.
- **Resultado de organização**: uma organização cujo nome corresponde à pesquisa (FR-008).

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A partir de qualquer organização, chega-se a uma pessoa de outra organização em 2 ações (escrever e
  escolher o resultado), sem usar o seletor de organizações.
- **SC-002**: Em 100% dos casos, depois de escolher um resultado, a pessoa encontrada está visível, destacada e
  centrada no diagrama, sem o utilizador ter de procurar.
- **SC-003**: Com o âmbito "Organização atual", 0 resultados de outras organizações aparecem.
- **SC-004**: Com 10 organizações carregadas, os resultados aparecem enquanto se escreve, sem atraso percetível.

## Assumptions

- "Organização" é a empresa da feature 004, e o seletor de organizações é o que já existe.
- A pesquisa continua a ser feita no campo que já existe no topo; não há uma pesquisa nova.
- A organização aberta continua a ser filtrada na árvore, como hoje; os resultados das outras organizações
  continuam na secção à parte, por baixo.
- O âmbito "Todas as organizações" é o comportamento de hoje, por isso é o valor por omissão.
- O âmbito fica guardado neste browser, como as outras preferências ("Empilhar subordinados", "Nome / Cargo").
- A pesquisa continua a não ignorar acentos. Ignorá-los seria uma melhoria à parte.
- Fora de âmbito: pesquisar por categoria, por telefone ou email, e pesquisar organizações que não estão
  carregadas neste browser.
