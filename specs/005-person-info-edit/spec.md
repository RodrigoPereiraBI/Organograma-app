# Feature Specification: Acrescentar informação às pessoas (contactos, clientes, …)

**Feature Branch**: `005-person-info-edit`

**Created**: 2026-12-04

**Status**: Adiada (2026-12-04): spec, plan e tasks aprovados; implementação fica para mais tarde

**Input**: User description: "esta funcionalidade deve permitir adicionar informação ao diagrama, para que eu possa adicionar contactos, clientes, etc"

## Contexto

Hoje a aplicação só mostra o que vem do ficheiro. Os clientes e os campos livres (`info`, feature 002) só se
acrescentam editando o JSON à mão, e o export do draw.io nem tem onde os pôr. O utilizador quer completar cada
pessoa diretamente na aplicação, com contactos, clientes e outras notas, sem mexer no ficheiro de origem.

## Clarifications

### Session 2026-12-04

- Q: Ao voltar a carregar o ficheiro de origem, o que acontece à informação acrescentada? → A: mantém-se nas
  pessoas que continuam a existir (ligada ao identificador da pessoa).
- Q: Há forma de descarregar a empresa com a informação acrescentada? → A: sim, um ficheiro JSON por empresa.
  (O utilizador respondeu "A" às duas perguntas.)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Acrescentar contactos a uma pessoa (Priority: P1)

O utilizador clica numa pessoa (na árvore ou no diagrama), abre o painel de detalhe e acrescenta contactos: email,
telefone ou outro (ex.: "Teams"). Os contactos ficam visíveis no painel; um email ou telefone abre a aplicação
de email ou de chamadas.

**Why this priority**: é o exemplo principal do pedido e o que mais falta hoje (o draw.io não tem contactos).

**Independent Test**: escolher uma pessoa, acrescentar um email e um telefone, fechar e voltar a abrir o
painel; os contactos continuam lá e são clicáveis.

**Acceptance Scenarios**:

1. **Given** uma pessoa sem contactos, **When** o utilizador acrescenta "Email: ana@empresa.pt", **Then** o painel
   mostra o email como ligação que abre o cliente de email.
2. **Given** uma pessoa com 2 contactos, **When** o utilizador apaga um, **Then** fica só o outro.
3. **Given** um email mal escrito (ex.: "ana@"), **When** o utilizador tenta guardar, **Then** vê uma mensagem
   junto ao campo e o contacto não é guardado.

---

### User Story 2 - Editar clientes e outras informações (Priority: P1)

O utilizador acrescenta ou retira clientes de uma pessoa, e acrescenta campos livres com nome e valor (ex.:
"Localização: Lisboa", "Notas: de férias até dia 15").

**Why this priority**: os clientes alimentam a pesquisa (feature 001) e são o outro exemplo do pedido.

**Independent Test**: acrescentar o cliente "ACME" a uma pessoa e pesquisar "ACME"; a pessoa aparece nos
resultados.

**Acceptance Scenarios**:

1. **Given** uma pessoa com o cliente "Globex", **When** o utilizador acrescenta "ACME", **Then** a pessoa tem os
   dois clientes e aparece na pesquisa por "ACME".
2. **Given** um campo livre "Localização: Porto", **When** o utilizador o muda para "Lisboa", **Then** o painel
   mostra "Lisboa".
3. **Given** um cliente repetido (ex.: "ACME" duas vezes), **When** o utilizador guarda, **Then** só fica um.

---

### User Story 3 - Não perder o que acrescentei (Priority: P2)

O que o utilizador acrescenta continua lá depois de recarregar a página e depois de voltar a carregar o ficheiro
de origem atualizado (ex.: uma nova versão do draw.io), nas pessoas que continuam a existir.

**Why this priority**: sem isto, o trabalho de completar as pessoas perde-se com facilidade.

**Independent Test**: acrescentar um contacto, recarregar a página e voltar a carregar o ficheiro de origem; o
contacto continua lá.

**Acceptance Scenarios**:

1. **Given** um contacto acrescentado, **When** a página é recarregada, **Then** o contacto continua lá.
2. **Given** um contacto acrescentado à pessoa X, **When** o utilizador carrega uma nova versão do mesmo ficheiro
   em que X continua a existir, **Then** X continua com o contacto.
3. **Given** um cliente acrescentado à pessoa X e um cliente que o ficheiro novo também traz para X, **When** o
   ficheiro é carregado, **Then** X tem os dois, sem repetidos.

---

### User Story 4 - Levar a informação para fora da aplicação (Priority: P3)

O utilizador descarrega a empresa vista, com tudo o que acrescentou, como ficheiro JSON, para guardar, partilhar
ou carregar noutro computador.

**Why this priority**: a informação fica só neste browser (feature 004); sem exportar, não sai daqui.

**Independent Test**: descarregar a empresa e carregá-la noutro browser; a informação acrescentada aparece.

**Acceptance Scenarios**:

1. **Given** a empresa "acme" com contactos acrescentados, **When** o utilizador a descarrega, **Then** recebe
   `acme.json` no formato aninhado, com a hierarquia, os clientes, os campos livres e os contactos.
2. **Given** esse ficheiro, **When** é carregado numa aplicação vazia, **Then** a empresa "acme" aparece igual.

---

### Edge Cases

- Pessoa que deixa de existir numa nova versão do ficheiro: a informação acrescentada a essa pessoa deixa de
  aparecer (não há onde a mostrar). Se a pessoa voltar numa versão seguinte, com o mesmo identificador, a
  informação volta a aparecer.
- Export do draw.io em que as caixas foram recriadas (identificadores novos): a informação não se liga às pessoas
  novas, mesmo com o mesmo nome.
- Campo livre sem nome ou sem valor: não é guardado; o utilizador vê porquê.
- Dois campos livres com o mesmo nome na mesma pessoa: erro junto ao campo e não se guarda até ser corrigido.
- Valores muito longos (ex.: notas com 2000 caracteres): aceites; o painel mostra-os com quebra de linha.
- Cancelar a edição: nada muda.
- Pesquisa ativa enquanto se edita: depois de guardar, a pesquisa é refeita com os dados novos.
- A raiz virtual "Organização" (feature 003) não é uma pessoa: não tem edição.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: No painel de detalhe, o utilizador MUST poder entrar em modo de edição da pessoa selecionada,
  guardar ou cancelar.
- **FR-002**: O utilizador MUST poder acrescentar, alterar e apagar contactos. Cada contacto tem um tipo (Email,
  Telefone ou Outro com nome livre) e um valor.
- **FR-003**: Emails MUST ter um formato válido (texto@domínio). Telefones MUST ter só dígitos, espaços, `+`, `-`
  e parênteses, com pelo menos 6 dígitos.
- **FR-004**: No painel, um email MUST abrir o cliente de email e um telefone MUST abrir a aplicação de chamadas.
- **FR-005**: O utilizador MUST poder acrescentar e retirar clientes. Nomes de clientes repetidos (ignorando
  maiúsculas e espaços) ficam um só.
- **FR-006**: O utilizador MUST poder acrescentar, alterar e apagar campos livres (nome + valor).
- **FR-007**: A pesquisa (feature 001) MUST considerar os clientes editados. Os contactos e os campos livres não
  entram na pesquisa.
- **FR-008**: O nome, o cargo e a hierarquia (quem reporta a quem) MUST NOT ser editáveis nesta feature.
- **FR-009**: A informação acrescentada MUST ficar guardada neste browser, como as empresas (feature 004).
- **FR-010**: Ao voltar a carregar o ficheiro de origem de uma empresa, a informação acrescentada MUST manter-se
  nas pessoas que continuam a existir (mesmo identificador). Os clientes do ficheiro e os acrescentados juntam-se
  sem repetidos. Um campo livre com o mesmo nome no ficheiro e na informação acrescentada mostra o valor
  acrescentado. Um cliente ou campo que o utilizador apagou e que vem do ficheiro continua apagado.
- **FR-013**: O utilizador MUST poder descarregar a empresa vista como ficheiro JSON no formato aninhado (feature
  001), com a informação acrescentada já incluída. O nome do ficheiro é o nome da empresa com `.json`.
- **FR-014**: Um ficheiro descarregado MUST poder ser carregado de novo e dar a mesma empresa.
- **FR-011**: Remover uma empresa (feature 004) MUST apagar também a informação acrescentada a essa empresa.
- **FR-012**: O diagrama continua a mostrar só o nome e o cargo nas caixas (feature 002); a informação aparece no
  painel de detalhe, que abre ao clicar na caixa.

### Key Entities

- **Contacto**: tipo (Email, Telefone, Outro + nome), valor. Pertence a uma pessoa.
- **Cliente**: nome. Uma pessoa tem zero ou mais, sem repetidos.
- **Campo livre**: nome e valor de texto (o `info` da feature 002). Nomes únicos por pessoa.
- **Pessoa** (features 001–004): ganha contactos; os clientes e os campos livres passam a ser editáveis.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Acrescentar um email a uma pessoa demora menos de 30 segundos, a partir da pessoa selecionada.
- **SC-002**: 100% dos emails e telefones inválidos dos testes são recusados antes de serem guardados, com uma
  mensagem a dizer porquê.
- **SC-003**: Depois de recarregar a página, 100% da informação acrescentada continua lá.
- **SC-004**: Um cliente acrescentado aparece na pesquisa logo depois de guardar, sem recarregar nada.
- **SC-005**: Depois de carregar uma nova versão do ficheiro de origem, 100% da informação acrescentada às pessoas
  que continuam a existir continua visível.
- **SC-006**: Um ficheiro descarregado e carregado de novo dá uma empresa igual em 100% das pessoas e campos.

## Assumptions

- Acrescentar e apagar pessoas, e mudar quem reporta a quem, ficam fora desta feature (exigem decidir o que
  acontece aos subordinados e mexem na hierarquia vinda do ficheiro). Podem ser uma feature seguinte.
- Há um só utilizador por browser; não há conflitos de edição.
- Os contactos também podem vir no ficheiro, num campo próprio da pessoa no formato aninhado; o export do draw.io
  continua sem contactos (só os nomes, cargos e a linha `Clientes:`).
- Exige emendar a constituição: "edição" e "exportação" estão fora de âmbito na v1 (Restrições Técnicas). O princípio IV (grafo só
  de leitura) mantém-se: a edição é no painel de detalhe, não no diagrama.
