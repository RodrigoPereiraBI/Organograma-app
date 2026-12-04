# Feature Specification: Importar o organograma a partir do export JSON do draw.io

**Feature Branch**: `003-drawio-import`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: User description: "Este é o tipo de JSON que vamos ter (export do draw.io com cells node/edge). Quero que a aplicação o aceite."

## Contexto

Os organogramas reais são desenhados no draw.io e exportados em JSON: `pages[].cells[]`, com caixas
(`type: "node"`, `label: "Nome\nCargo"`) e setas (`type: "edge"`, `source` → `target`). A aplicação, hoje, só
aceita o formato aninhado da feature 001. Esta feature faz a aplicação aceitar também o export do draw.io,
convertendo-o para a mesma estrutura. Pesquisa, árvore, breadcrumb, detalhe e diagrama ficam iguais.

Exemplo real analisado (2026-12-04): 14 pessoas e 14 setas, das quais 2 são de uma pessoa para ela
própria, 1 tem só uma ponta, 1 está no sentido contrário, e há 1 pessoa sem chefe.

## Clarifications

### Session 2026-12-04

- Q: Mais de uma pessoa sem chefe (várias raízes)? → A: **default assumido** (recomendado; o utilizador não
  escolheu outra opção): criar uma raiz virtual "Organização" com as raízes reais como subordinados.
- Q: De onde vêm os clientes? → A: **default assumido**: de uma linha do label que comece por `Clientes:`,
  com os nomes separados por vírgulas. Revisitar se o draw.io passar a guardá-los noutro sítio (ex.: Edit Data).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Carregar o export do draw.io (Priority: P1)

O utilizador exporta o organograma do draw.io para JSON e carrega-o como qualquer outro ficheiro (escolher o
ficheiro ou colar o texto). A aplicação reconhece o formato e mostra a hierarquia.

**Why this priority**: É o formato que a equipa vai usar de facto. Sem isto, a aplicação não serve para os
dados reais.

**Independent Test**: Carregar o exemplo real. Aparece a hierarquia de Tomás Vieira (CTO), com Nuno Batista,
Hugo Freitas e os respetivos subordinados (depois de corrigida a seta invertida, ver Edge Cases).

**Acceptance Scenarios**:

1. **Given** um export do draw.io válido com uma só pessoa sem chefe, **When** o utilizador o carrega,
   **Then** essa pessoa é a raiz e cada seta "A → B" faz de A subordinado direto de B.
2. **Given** a caixa com o label `"Nuno Pinto\nIT Infra\nCoordinator"`, **When** o ficheiro é carregado,
   **Then** o nome é "Nuno Pinto" e o cargo "IT Infra Coordinator".
3. **Given** a caixa com o label `"Sofia Matos\nAccount Manager\nClientes: ACME, Globex"`, **When** o ficheiro
   é carregado, **Then** o cargo é "Account Manager" e os clientes são ACME e Globex, que a pesquisa encontra.
4. **Given** um ficheiro no formato aninhado da feature 001, **When** é carregado, **Then** funciona como
   antes. Os dois formatos convivem.

---

### User Story 2 - Perceber e corrigir problemas do desenho (Priority: P1)

Os ficheiros desenhados à mão têm erros: setas soltas, setas de uma pessoa para ela própria, pessoas sem chefe,
ciclos. O utilizador vê o que foi ignorado ou ajustado, para corrigir no draw.io. Os erros que impedem
construir uma hierarquia bloqueiam o carregamento, com uma mensagem clara.

**Why this priority**: Sem isto, um desenho errado mostra uma hierarquia errada sem aviso (ex.: o André
Moura a aparecer acima do CTO).

**Independent Test**: Carregar o exemplo real e ver os avisos: duas setas de uma pessoa para ela própria
ignoradas, uma seta solta ignorada, e duas raízes (Daniel Moura, Sérgio Alves) agrupadas em "Organização".

**Acceptance Scenarios**:

1. **Given** setas com `source` igual ao `target`, **When** o ficheiro é carregado, **Then** são ignoradas e
   aparece um aviso por cada uma, com o nome da pessoa.
2. **Given** uma seta sem `source` ou sem `target`, ou que aponta para algo que não é uma caixa, **When** o
   ficheiro é carregado, **Then** é ignorada e aparece um aviso com o nome da pessoa na ponta que existe (se
   houver).
3. **Given** duas ou mais pessoas sem chefe, **When** o ficheiro é carregado, **Then** aparece uma raiz
   "Organização" com essas pessoas como subordinados diretos, e um aviso a listá-las.
4. **Given** uma pessoa com setas para dois chefes diferentes, **When** o ficheiro é carregado, **Then** o
   carregamento falha com "<Nome> tem mais do que um chefe: <A>, <B>.", e a árvore anterior fica intacta.
5. **Given** setas que formam um ciclo (A → B → A), **When** o ficheiro é carregado, **Then** o carregamento
   falha com "Ciclo na hierarquia: <A> › <B> › <A>.", e a árvore anterior fica intacta.
6. **Given** um carregamento sem avisos, **When** termina, **Then** não aparece nenhum aviso. Um carregamento
   seguinte limpa os avisos anteriores.

### Edge Cases

- Seta no sentido contrário (ex.: CTO → Daniel Moura): não é detetável em geral, porque o sentido é a única
  fonte da hierarquia. O efeito visível é uma raiz inesperada, sinalizada pelo aviso de várias raízes.
- Duas setas iguais (o mesmo par A → B): conta como uma.
- Label com espaços ou linhas vazias: o texto é aparado e as linhas vazias ignoradas. A primeira linha não
  vazia é o nome.
- Caixa sem label, ou com o label vazio: o carregamento falha com "Caixa <id> sem nome."
- Ficheiro com várias páginas: só se usa a primeira, e aparece um aviso se houver mais.
- `cells` com outros tipos (ex.: `layer`): são ignoradas sem aviso.
- O campo `html` é ignorado, porque o `label` já tem o texto sem formatação.
- Raiz virtual: não tem cargo nem clientes. No painel de detalhe e no breadcrumb aparece como
  "Organização".

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: O sistema MUST reconhecer automaticamente o export do draw.io (documento com `pages` como
  lista) e distingui-lo do formato aninhado. Os dois formatos entram pelos mesmos sítios (ficheiro e colar).
- **FR-002**: Cada caixa (`type: "node"`) MUST dar origem a uma pessoa com o `id` da caixa, o nome (primeira
  linha não vazia do label), o cargo (restantes linhas, exceto `Clientes:`, juntas com espaço) e os clientes.
- **FR-003**: Uma linha do label que comece por `Clientes:` (sem distinguir maiúsculas de minúsculas) MUST
  dar a lista de clientes, separados por vírgulas e aparados. Os vazios são descartados.
- **FR-004**: Cada seta (`type: "edge"`) válida "source → target" MUST fazer de `source` subordinado direto de
  `target`.
- **FR-005**: Setas de uma pessoa para ela própria, e setas sem ponta ou com uma ponta que não é uma caixa, MUST
  ser ignoradas, com um aviso cada.
- **FR-006**: Uma pessoa com mais do que um chefe distinto MUST fazer falhar o carregamento com uma mensagem
  que nomeia a pessoa e os chefes.
- **FR-007**: Um ciclo MUST fazer falhar o carregamento com uma mensagem que nomeia as pessoas do ciclo.
- **FR-008**: Com exatamente uma pessoa sem chefe, essa pessoa MUST ser a raiz. Com mais do que uma, MUST ser
  criada uma raiz "Organização" com todas elas, e MUST aparecer um aviso a listá-las.
- **FR-009**: Os avisos MUST aparecer junto à zona de carregamento, de forma não bloqueante, e MUST ser
  substituídos a cada carregamento. _(2026-12-04, pedido do utilizador)_: ficam escondidos atrás de um ícone de
  informação com o número de avisos; a lista abre num popup ao clicar no ícone.
- **FR-010**: Uma falha de carregamento MUST NOT alterar a árvore que já estava carregada (o mesmo que a
  feature 001, FR-005).
- **FR-011** _(acrescentado a 2026-12-04, pedido do utilizador)_: Uma linha do label com a forma `Chave: valor`
  (ex.: `Email: ana@empresa.pt`, `Tel: +351 912 345 678`, `Localização: Lisboa`) MUST passar a um campo de
  informação da pessoa (o `info` da feature 002), e não fazer parte do cargo. `Clientes:` continua a dar os
  clientes. A mesma chave repetida junta os valores com ", ". Uma linha com chave mas sem valor é ignorada. Uma
  linha cujo valor comece por `//` (um URL como `https://…`) não é um campo.
- **FR-012** _(idem)_: No painel de detalhe, um valor de informação que seja um email MUST abrir o cliente de email,
  e um telefone (só dígitos, espaços, `+`, `-` e parênteses, com pelo menos 6 dígitos) MUST abrir a aplicação de
  chamadas. Isto vale para qualquer origem (draw.io ou JSON aninhado).

### Key Entities

- **Caixa (draw.io)**: tem um `id` e um `label`. Dá origem a uma Pessoa.
- **Seta (draw.io)**: tem `source` e `target`. Dá origem a uma relação chefe → subordinado.
- **Aviso**: um texto que descreve algo ignorado ou ajustado, válido só para o último carregamento.
- **Raiz virtual "Organização"**: uma pessoa sintética, criada só quando há várias raízes.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: O exemplo real (14 pessoas) carrega sem erros e mostra 14 pessoas, mais a raiz virtual.
- **SC-002**: 100% dos problemas do exemplo real (2 setas de uma pessoa para ela própria, 1 seta solta, várias
  raízes) aparecem como avisos que nomeiam as pessoas envolvidas.
- **SC-003**: Ficheiros com ciclos ou com pessoas com dois chefes são rejeitados em 100% dos casos testados,
  e a árvore anterior fica intacta.
- **SC-004**: Os ficheiros no formato aninhado continuam a carregar como antes: os testes da feature 001
  continuam a passar.
- **SC-005**: Um export com 500 caixas carrega em menos de 1 segundo.

## Assumptions

- O export segue a forma observada (`pages[0].cells[]` com `type`, `id`, `label`, `source`, `target`). Outros
  formatos do draw.io (XML `.drawio`) ficam fora de âmbito.
- O sentido das setas é sempre subordinado → chefe, como em 12 das 13 setas reais do exemplo. Inverter o
  sentido globalmente fica fora de âmbito. Se for preciso, é uma opção futura.
- Clientes: linha `Clientes:` no label (ver Clarifications). Se a equipa preferir outra fonte, muda só o
  conversor.
- Esta feature altera o âmbito da v1. Exige uma emenda à constituição (fim de "Restrições Técnicas") e ao handoff
  §5, que proíbem "formato plano".
