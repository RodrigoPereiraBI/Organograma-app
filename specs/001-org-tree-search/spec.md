# Feature Specification: Organograma em lista com pesquisa

**Feature Branch**: `001-org-tree-search`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: User description: "001-org-tree-search: carregar e validar o JSON da estrutura da empresa, construir o índice, tree, pesquisa de pessoas e clientes, breadcrumb e painel de detalhe (docs/handoff.md, secções 3 e 4.1–4.4)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Carregar a estrutura da empresa (Priority: P1)

O utilizador tem um ficheiro com a hierarquia da empresa: cada pessoa tem nome, cargo e,
opcionalmente, clientes e subordinados. Pode carregá-lo de três formas: escolhendo o ficheiro,
colando o texto, ou carregando o exemplo incluído. Se o conteúdo for inválido, vê uma mensagem
que diz o que está errado, e a estrutura que já estava carregada continua no ecrã.

**Why this priority**: Sem dados carregados, nenhuma das outras funcionalidades tem conteúdo.

**Independent Test**: Carregar o exemplo e ver a raiz (Ana Silva, CEO). Depois colar um texto
inválido e ver a mensagem de erro, com a estrutura anterior ainda visível.

**Acceptance Scenarios**:

1. **Given** a aplicação acabada de abrir, **When** o utilizador clica em "Carregar exemplo",
   **Then** a estrutura de exemplo aparece, com a raiz visível e os seus subordinados diretos à vista.
2. **Given** um ficheiro válido no disco, **When** o utilizador o escolhe, **Then** a estrutura
   desse ficheiro substitui a anterior.
3. **Given** um texto válido colado na área de texto, **When** o utilizador confirma o
   carregamento, **Then** a estrutura colada substitui a anterior.
4. **Given** uma estrutura já carregada, **When** o utilizador carrega conteúdo com dois nós com o
   mesmo identificador, **Then** aparece uma mensagem a indicar o identificador duplicado e a
   estrutura anterior fica intacta.
5. **Given** uma estrutura já carregada, **When** o utilizador carrega texto que não é JSON
   válido, **Then** aparece uma mensagem de erro de sintaxe e a estrutura anterior fica intacta.

---

### User Story 2 - Pesquisar pessoas e clientes com contexto (Priority: P1)

O utilizador escreve um termo, por exemplo um nome de cliente. A lista passa a mostrar só as
pessoas que correspondem ao termo, sempre com a cadeia hierárquica completa até ao topo. Assim
percebe logo quem é responsável pelo cliente e a quem essa pessoa reporta.

**Why this priority**: É o ponto central da aplicação: responder a "quem trata do cliente X e
qual é a sua linha hierárquica?".

**Independent Test**: Com o exemplo carregado, pesquisar "umbrella". A lista mostra
Ana Silva › Pedro Neves › Tiago Pires › Carla Sousa, com a indicação "cliente: Umbrella", e o
ramo do CTO desaparece.

**Acceptance Scenarios**:

1. **Given** o exemplo carregado, **When** o utilizador pesquisa "umbrella", **Then** só aparece a
   cadeia Ana Silva → Pedro Neves → Tiago Pires → Carla Sousa, toda aberta, e Carla Sousa mostra
   "cliente: Umbrella" com o texto encontrado destacado.
2. **Given** o exemplo carregado, **When** o utilizador pesquisa "marta", **Then** aparecem Ana
   Silva, Rui Costa, Marta Reis e **todos** os subordinados de Marta Reis (João Lopes, Inês Faria).
3. **Given** o exemplo carregado, **When** o utilizador pesquisa "developer", **Then** os resultados
   são João Lopes e Inês Faria, com o texto encontrado destacado no cargo.
4. **Given** uma pesquisa ativa, **When** o utilizador apaga o termo, **Then** a lista completa
   volta a aparecer.
5. **Given** o exemplo carregado, **When** o utilizador pesquisa um termo que não existe, **Then** a
   lista fica vazia e aparece a mensagem "Sem resultados".
6. **Given** o utilizador a escrever, **When** escreve várias letras seguidas, **Then** a lista só é
   filtrada quando ele pára de escrever, e não a cada tecla.

---

### User Story 3 - Navegar a hierarquia e ver o detalhe (Priority: P2)

O utilizador abre e fecha ramos da lista, como num explorador de ficheiros, e clica numa pessoa.
O painel de detalhe mostra os dados dessa pessoa, e o caminho no topo (breadcrumb) mostra a
cadeia desde a raiz. Clicar num item do caminho seleciona essa pessoa.

**Why this priority**: É a navegação básica. Torna a pesquisa útil, mas a pesquisa já mostra
contexto sem ela.

**Independent Test**: Com o exemplo carregado, abrir CCO › Tiago Pires e clicar em Carla Sousa.
O breadcrumb mostra "Ana Silva (CEO) › Pedro Neves (CCO) › Tiago Pires (Account Manager) ›
Carla Sousa (Junior AM)". Clicar em "Pedro Neves (CCO)" seleciona essa pessoa.

**Acceptance Scenarios**:

1. **Given** o exemplo carregado, **When** o utilizador abre ou fecha um ramo, **Then** os
   subordinados desse ramo aparecem ou desaparecem, e os outros ramos ficam como estavam.
2. **Given** o exemplo carregado, **When** o utilizador clica em Tiago Pires, **Then** o painel de
   detalhe mostra o nome, o cargo, os clientes (Initech), o chefe direto (Pedro Neves) e o número
   de subordinados diretos (1).
3. **Given** Carla Sousa selecionada, **When** o utilizador clica em "Pedro Neves (CCO)" no
   breadcrumb, **Then** Pedro Neves fica selecionado na lista, com os antecessores abertos, e o
   painel e o breadcrumb são atualizados.
4. **Given** uma pessoa selecionada, **When** o utilizador clica no chefe direto no painel de
   detalhe, **Then** esse chefe fica selecionado.
5. **Given** a lista, **When** uma pessoa tem clientes, **Then** a sua linha mostra um indicador com
   o número de clientes. Quem não tem clientes não tem indicador.

---

### Edge Cases

- Raiz sem subordinados: a lista mostra uma só linha, e o breadcrumb tem um só item.
- `clients` vazio, ou ausente: não há indicador na linha, e o painel diz "Sem clientes".
- `children` vazio, ou ausente: a pessoa é uma folha e não tem controlo de abrir/fechar.
- O mesmo cliente atribuído a várias pessoas: é permitido, e a pesquisa encontra todas.
- O termo corresponde a vários clientes da mesma pessoa: a linha mostra todos os que corresponderam.
- O termo corresponde a um chefe e a um subordinado: aparecem os dois, e a sub-árvore do chefe fica
  inteira.
- A pessoa selecionada não faz parte do resultado da pesquisa: a seleção, o painel e o breadcrumb
  mantêm-se. Ao limpar a pesquisa, ela volta a estar visível, com os antecessores abertos.
- O termo tem espaços à volta: são ignorados. Um termo só com espaços equivale a não haver pesquisa.
- O conteúdo é um array, ou tem várias raízes: é rejeitado com "É esperada uma única raiz (objeto)".
- Falta um campo obrigatório, ou tem o tipo errado (ex.: `name` numérico, `clients` com um número):
  é rejeitado, e a mensagem indica o campo e o nó (pelo `id`, quando existir).
- O ficheiro não é texto ou está vazio: é rejeitado com uma mensagem de erro de sintaxe.
- Campos extra desconhecidos são ignorados.

## Requirements *(mandatory)*

### Functional Requirements

**Carregamento e validação**

- **FR-001**: Os utilizadores MUST poder carregar a estrutura a partir de um ficheiro local `.json`.
- **FR-002**: Os utilizadores MUST poder colar o conteúdo numa área de texto e carregá-lo.
- **FR-003**: Os utilizadores MUST poder carregar uma estrutura de exemplo com uma única ação.
- **FR-004**: O sistema MUST validar o conteúdo antes de o aceitar: sintaxe JSON válida e uma única
  raiz (objeto). Cada nó MUST ter `id` (texto, único em toda a árvore), `name` (texto) e `role`
  (texto). `clients`, se existir, MUST ser uma lista de textos. `children`, se existir, MUST ser uma
  lista de nós.
- **FR-005**: Se a validação falhar, o sistema MUST mostrar uma mensagem que identifique o problema
  e o nó afetado, e MUST NOT alterar a estrutura que estava carregada.
- **FR-006**: Quando aceita uma estrutura nova, o sistema MUST limpar a seleção, a pesquisa e as
  mensagens de erro anteriores.

**Lista (tree)**

- **FR-007**: O sistema MUST mostrar a estrutura como uma lista hierárquica, com ramos que se abrem
  e fecham, de profundidade ilimitada.
- **FR-008**: Cada linha MUST mostrar um ícone, o nome, o cargo e, quando a pessoa tiver clientes,
  um indicador com o número de clientes.
- **FR-009**: Depois de carregar, a raiz MUST aparecer aberta, com os subordinados diretos visíveis.
- **FR-010**: Clicar numa linha MUST selecioná-la e destacá-la visualmente. Abrir ou fechar um ramo
  MUST NOT alterar a seleção.

**Pesquisa**

- **FR-011**: A pesquisa MUST procurar o termo, sem distinguir maiúsculas de minúsculas, no nome,
  no cargo e em cada cliente de cada pessoa.
- **FR-012**: O resultado MUST incluir as pessoas encontradas e todos os seus antecessores até à
  raiz. Ramos sem nenhuma pessoa encontrada MUST ser removidos.
- **FR-013**: Uma pessoa encontrada MUST manter toda a sua sub-árvore no resultado.
- **FR-014**: Com uma pesquisa ativa, todos os ramos do resultado MUST aparecer abertos.
- **FR-015**: A pesquisa MUST ser aplicada só depois de 250 ms sem novas teclas.
- **FR-016**: O texto encontrado MUST ficar destacado no nome ou no cargo. Quando o termo
  corresponder a um cliente, a linha MUST mostrar "cliente: <nome do cliente>", com o termo
  destacado.
- **FR-017**: Quando não houver resultados, o sistema MUST mostrar a mensagem "Sem resultados".
- **FR-018**: Limpar a pesquisa MUST repor a lista completa, com os antecessores da pessoa
  selecionada (se houver) abertos.

**Breadcrumb**

- **FR-019**: O sistema MUST mostrar o caminho da raiz até à pessoa selecionada, no formato
  `Nome (Cargo) › Nome (Cargo) › …`, com tantos níveis quantos a hierarquia tiver.
- **FR-020**: Clicar num item do caminho MUST selecionar essa pessoa e abrir os seus antecessores
  na lista.
- **FR-021**: Sem pessoa selecionada, o breadcrumb MUST ficar vazio ou mostrar uma indicação neutra
  (ex.: "Nenhuma pessoa selecionada").

**Painel de detalhe**

- **FR-022**: Com uma pessoa selecionada, o painel MUST mostrar o nome, o cargo, a lista de
  clientes, o chefe direto (ou "—" para a raiz) e o número de subordinados diretos.
- **FR-023**: O chefe direto no painel MUST ser clicável, e o clique seleciona-o.

### Key Entities

- **Pessoa (nó da organização)**: tem um identificador único, um nome, um cargo, uma lista opcional
  de clientes e uma lista opcional de subordinados (também pessoas). Tem no máximo um chefe direto.
  Só a raiz não tem chefe.
- **Cliente**: é um nome (texto) associado a uma pessoa responsável, não uma entidade autónoma. O
  mesmo nome pode aparecer em várias pessoas.
- **Caminho (breadcrumb)**: a sequência ordenada de pessoas da raiz até uma pessoa, obtida a subir
  pelos chefes diretos.
- **Seleção**: no máximo uma pessoa selecionada de cada vez, partilhada pela lista, pelo breadcrumb
  e pelo painel (e, na feature 002, pelo grafo).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Com o exemplo carregado, um utilizador descobre quem é o responsável pelo cliente
  "Umbrella" e a quem reporta em menos de 10 segundos, sem abrir ramos à mão.
- **SC-002**: Para uma organização de 500 pessoas, o resultado da pesquisa aparece em menos de
  0,5 s depois de o utilizador parar de escrever.
- **SC-003**: Uma organização de 500 pessoas carrega e fica visível em menos de 1 segundo.
- **SC-004**: 100% dos conteúdos inválidos testados (sintaxe, raiz múltipla, `id` duplicado ou em
  falta, tipos errados) são rejeitados com mensagem, e a estrutura anterior fica intacta em todos
  os casos.
- **SC-005**: Para qualquer pessoa selecionada, o breadcrumb mostra exatamente a cadeia de chefes
  até à raiz, por ordem, seja qual for a profundidade.
- **SC-006**: Os casos de pesquisa das User Stories (cliente numa folha profunda, chefe com
  subordinados, ramo sem resultados) dão o resultado esperado em 100% das execuções dos testes.

## Assumptions

- Os utilizadores são internos e o conteúdo é carregado por eles próprios. Não há dados sensíveis
  a proteger para além do que já está no browser deles.
- Sem persistência: recarregar a página perde a estrutura (constituição, princípio II).
- A estrutura de exemplo é a do `docs/handoff.md` §3 e é entregue com a aplicação.
- "Número de subordinados" no painel = **subordinados diretos**. O total da sub-árvore fica fora da
  v1. Opção mais simples, assinalada.
- Colar texto exige uma ação explícita de confirmar ("Carregar"). Não se carrega a cada tecla.
- Ao limpar a pesquisa, a lista volta ao estado inicial (raiz aberta), mais os antecessores da
  seleção. Não se guarda o estado de abertura anterior à pesquisa. Opção mais simples, assinalada.
- Escala-alvo da v1: até ~2000 pessoas, sem virtual scroll (handoff §4.2).
- O layout da página (header com carregamento e pesquisa, breadcrumb por baixo, lista e painel à
  direita) segue o handoff §4.6. Na feature 002, o diagrama entra na coluna central (sem tabs, ver 002 FR-022).
- Fora de âmbito: vista em grafo (feature 002), edição, formato plano `managerId`, virtual scroll e
  exportação.
