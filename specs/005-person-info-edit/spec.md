# Feature Specification: Acrescentar informação às pessoas (contactos, clientes, …)

**Feature Branch**: `005-person-info-edit`

**Created**: 2026-12-04

**Status**: Draft

**Input**: User description: "esta funcionalidade deve permitir adicionar informação ao diagrama, para que eu possa adicionar contactos, clientes, etc"

## Contexto

Hoje a aplicação só mostra o que vem do ficheiro. Os clientes e os campos livres (`info`, feature 002) só se
acrescentam editando o JSON à mão, e o export do draw.io nem tem onde os pôr. O utilizador quer completar cada
pessoa diretamente na aplicação, com contactos, clientes e outras notas, sem mexer no ficheiro de origem.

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

O que o utilizador acrescenta continua lá depois de recarregar a página e [NEEDS CLARIFICATION: depois de voltar
a carregar o ficheiro de origem atualizado (ex.: nova versão do draw.io)?].

**Why this priority**: sem isto, o trabalho de completar as pessoas perde-se com facilidade.

**Independent Test**: acrescentar um contacto, recarregar a página, e verificar que o contacto continua lá.

**Acceptance Scenarios**:

1. **Given** um contacto acrescentado, **When** a página é recarregada, **Then** o contacto continua lá.

---

### User Story 4 - Levar a informação para fora da aplicação (Priority: P3)

[NEEDS CLARIFICATION: o utilizador pode descarregar a empresa, com tudo o que acrescentou, como ficheiro JSON
(para guardar, partilhar ou voltar a carregar noutro computador)?]

**Why this priority**: a informação fica só neste browser (feature 004); sem exportar, não sai daqui.

**Independent Test**: descarregar a empresa e carregá-la noutro browser; a informação acrescentada aparece.

---

### Edge Cases

- Pessoa que deixa de existir numa nova versão do ficheiro: a informação acrescentada a essa pessoa deixa de
  aparecer (não há onde a mostrar).
- Campo livre sem nome ou sem valor: não é guardado; o utilizador vê porquê.
- Dois campos livres com o mesmo nome na mesma pessoa: o segundo substitui o primeiro (aviso junto ao campo).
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
- **FR-010**: Ao voltar a carregar o ficheiro de origem de uma empresa, a informação acrescentada MUST
  [NEEDS CLARIFICATION: manter-se nas pessoas que continuam a existir (pelo identificador), ou ser substituída
  pela do ficheiro?]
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

## Assumptions

- Acrescentar e apagar pessoas, e mudar quem reporta a quem, ficam fora desta feature (exigem decidir o que
  acontece aos subordinados e mexem na hierarquia vinda do ficheiro). Podem ser uma feature seguinte.
- Há um só utilizador por browser; não há conflitos de edição.
- Os contactos também podem vir no ficheiro, num campo próprio da pessoa no formato aninhado; o export do draw.io
  continua sem contactos (só os nomes, cargos e a linha `Clientes:`).
- Exige emendar a constituição: "edição" está fora de âmbito na v1 (Restrições Técnicas). O princípio IV (grafo só
  de leitura) mantém-se: a edição é no painel de detalhe, não no diagrama.
