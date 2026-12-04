# Feature Specification: Visualização da árvore (estilo p360) e diagrama do organograma

**Feature Branch**: `002-org-tree-graph-view`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: User description: "quero definir a visualização da arvore e do diagrama em cytoscape, a intenção é ter uma arvore como a que esta presente em C:\repos\p360_is\ready\apps\p360-app"

## Contexto

A feature 001 define **o que** a lista faz: carregar, pesquisar, selecionar, breadcrumb e detalhe.
Esta feature define **como se vê**:

1. a árvore em lista, com o mesmo aspeto e comportamento visual da árvore lateral do p360-app;
2. o diagrama do organograma, só de leitura, sincronizado com a seleção.

Referência visual da árvore do p360-app: `p360-app/src/app/tree/tree.html` e `tree.scss`, e o breadcrumb em
`shared/tree-breadcrumb/`. **Copia-se o aspeto, não o componente** (handoff §8).

## Clarifications

### Session 2026-12-04

- Q: Disposição da página: barra lateral como no p360-app, ou tabs como no handoff? → A: Opção A.
  A árvore fica numa barra lateral à esquerda, sempre visível, e o diagrama na área principal. O
  painel de detalhe foi ajustado na pergunta "Onde aparecem os detalhes…?", mais abaixo (FR-022).
- Q: O que mostra cada caixa do diagrama? → A: Só o nome e o cargo. O número de clientes deixa de aparecer na
  caixa e fica no detalhe (FR-010).
- Q: Quando se clica numa caixa do diagrama, onde aparecem os detalhes da pessoa? → A: Opção B. Um
  painel de detalhe que está fechado por defeito, abre à direita quando se seleciona uma pessoa e
  fecha com ✕ (FR-022, FR-027).
- Q: Que informação extra mostra o painel de detalhe? → A: Opção C. Os dados calculados a partir da
  hierarquia (clientes, chefe, lista clicável de subordinados diretos, total da equipa) mais um campo
  livre opcional `info` no ficheiro, com pares chave/valor, mostrado como lista (FR-028, FR-029).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Árvore com o aspeto da do p360-app (Priority: P1)

O utilizador vê a estrutura numa árvore lateral compacta, igual à que já conhece do p360-app. Cada
linha tem um botão de seta para abrir ou fechar, um ícone, o nome e indicadores à direita. A
indentação cresce com o nível. A linha selecionada tem fundo cinzento e uma barra colorida à
esquerda. Ao passar o rato (ou com o foco do teclado) sobre uma pessoa aparece um painel flutuante
com os dados principais.

**Why this priority**: A equipa já usa o p360-app. A mesma linguagem visual dispensa
aprendizagem, e a árvore é a vista principal.

**Independent Test**: Com o exemplo carregado, comparar lado a lado com a árvore do p360-app: altura
das linhas, setas, indentação, ícone, estado selecionado e painel flutuante. Os elementos são
equivalentes.

**Acceptance Scenarios**:

1. **Given** o exemplo carregado, **When** o utilizador olha para a árvore, **Then** cada linha tem
   a mesma altura, a indentação aumenta um passo fixo por nível, e quem tem subordinados mostra uma
   seta (› fechado, ˅ aberto). As folhas reservam o mesmo espaço, sem seta, para os nomes ficarem
   alinhados.
2. **Given** o exemplo carregado, **When** o utilizador clica na seta de Pedro Neves, **Then** os
   subordinados aparecem ou desaparecem, e a seleção não muda.
3. **Given** o exemplo carregado, **When** o utilizador clica no nome de Sofia Matos, **Then** a
   linha fica com fundo cinzento e uma barra de destaque à esquerda, e não se desloca nem muda de
   tamanho.
4. **Given** o exemplo carregado, **When** o utilizador passa o rato sobre o ícone ou o nome de
   Tiago Pires, **Then** aparece ao lado um painel flutuante com "Nome", "Cargo" e "Clientes".
   O painel desaparece quando o rato sai.
5. **Given** uma pessoa com clientes, **When** a linha é mostrada, **Then** aparece à direita do
   nome um indicador com o número de clientes. Quem tem subordinados e quem não tem usa ícones
   diferentes.
6. **Given** nenhuma estrutura carregada, **When** o utilizador abre a aplicação, **Then** a árvore
   mostra "Sem dados disponíveis".

---

### User Story 2 - Ver o organograma em diagrama (Priority: P1)

O utilizador quer uma visão de conjunto: vê a organização inteira como um diagrama de caixas
ligadas, de cima (raiz) para baixo. Pode aproximar, afastar e deslocar a vista, e tem um botão
para voltar a enquadrar tudo. Não pode mover caixas nem alterar a estrutura.

**Why this priority**: É o complemento visual pedido. Mostra a forma da organização, o que a
lista não mostra.

**Independent Test**: Com o exemplo carregado, abrir o diagrama. Ver 9 caixas e 8 ligações, com a
raiz no topo. Fazer zoom, deslocar e carregar em "Enquadrar". Tentar arrastar uma caixa: ela não
se move.

**Acceptance Scenarios**:

1. **Given** o exemplo carregado, **When** o utilizador abre o diagrama, **Then** cada pessoa
   aparece numa caixa com o nome e o cargo, há uma ligação de cada chefe para cada subordinado
   direto, e a raiz está no topo, com os níveis seguintes por baixo.
2. **Given** o diagrama aberto, **When** o utilizador usa a roda do rato ou arrasta o fundo,
   **Then** a vista aproxima, afasta ou desloca-se.
3. **Given** o diagrama aproximado num canto, **When** o utilizador carrega em "Enquadrar",
   **Then** a organização inteira volta a caber na área visível.
4. **Given** o diagrama aberto, **When** o utilizador tenta arrastar uma caixa, **Then** a caixa
   não se move, e a vista pode deslocar-se como se o fundo tivesse sido arrastado.
5. **Given** uma pessoa com clientes, **When** aparece no diagrama, **Then** a caixa mostra só o nome e
   o cargo. Os clientes não aparecem na caixa nem como caixas próprias: vêem-se no detalhe.

---

### User Story 3 - Seleção sincronizada entre árvore, breadcrumb e diagrama (Priority: P2)

O utilizador seleciona uma pessoa em qualquer sítio (árvore, breadcrumb ou diagrama) e todas as
vistas mostram a mesma seleção. No diagrama, a pessoa selecionada e o caminho até à raiz ficam
destacados, e a vista centra-se nela.

**Why this priority**: Liga as duas vistas. Cada vista funciona sozinha, mas a sincronização
torna o diagrama útil para navegar.

**Independent Test**: Selecionar Carla Sousa na árvore e abrir o diagrama: Carla Sousa está
centrada e destacada, e o caminho até Ana Silva também. Clicar em Rui Costa no diagrama e voltar à
árvore: Rui Costa está selecionado, com os antecessores abertos, e o breadcrumb diz
"Ana Silva (CEO) › Rui Costa (CTO)".

**Acceptance Scenarios**:

1. **Given** Carla Sousa selecionada na árvore, **When** o diagrama é mostrado, **Then** a vista
   desloca-se suavemente para centrar Carla Sousa, a caixa dela tem o destaque de seleção, e as
   caixas e ligações até à raiz têm um destaque de caminho.
2. **Given** o diagrama aberto, **When** o utilizador clica na caixa de Rui Costa, **Then** Rui
   Costa fica selecionado na árvore (com os antecessores abertos e a linha visível), o breadcrumb é
   atualizado, e o painel de detalhe abre (ou é atualizado, se já estiver aberto) com os dados de Rui
   Costa.
3. **Given** uma pessoa selecionada, **When** o utilizador clica num item do breadcrumb, **Then** a
   seleção muda na árvore e no diagrama.
4. **Given** uma pesquisa ativa (feature 001), **When** o diagrama é mostrado, **Then** as pessoas
   fora do resultado ficam esbatidas mas visíveis, e as do resultado mantêm a cor normal.
5. **Given** o diagrama aberto, **When** o utilizador clica no fundo vazio, **Then** a seleção não
   muda.

---

### User Story 4 - Breadcrumb com o aspeto do p360-app (Priority: P3)

O breadcrumb segue o estilo do p360-app: cada nível é um botão compacto com um pequeno ícone e o
texto `Nome (Cargo)`, separado do seguinte por ›. Textos longos são cortados com reticências.

**Why this priority**: É acabamento visual. O comportamento já está definido na feature 001.

**Independent Test**: Selecionar Carla Sousa e ver 4 botões separados por ›, cada um com ícone.

**Acceptance Scenarios**:

1. **Given** Carla Sousa selecionada, **When** o utilizador olha para o breadcrumb, **Then** vê 4
   botões com ícone, separados por ›, e o último corresponde à pessoa selecionada.
2. **Given** um nome com mais de 40 caracteres, **When** aparece no breadcrumb, **Then** o texto é
   cortado com reticências, e o nome completo aparece ao passar o rato.

---

### Edge Cases

- Pessoa sem `info`, ou com `info` vazio: o painel não mostra a secção de informação adicional.
- `info` com um valor que não é texto (número, lista, objeto): o carregamento é rejeitado com
  `Nó "<id>": "info" tem de ter só valores de texto.`, e a árvore anterior fica intacta.
- Valores de `info` que parecem endereços (email, URL): mostram-se como texto simples, sem ligação
  automática.

- Organização com uma só pessoa: o diagrama mostra uma caixa, e "Enquadrar" centra-a sem zoom
  exagerado.
- Organização larga (um chefe com 30+ subordinados diretos): o diagrama continua legível e
  "Enquadrar" mostra tudo, mesmo que pequeno. O utilizador aproxima com zoom.
- Nomes ou cargos longos: na árvore são cortados com reticências numa só linha (a altura da linha
  não muda). No diagrama, o texto da caixa quebra em linhas ou é cortado, sem sair da caixa.
- Carregar uma estrutura nova com o diagrama aberto: o diagrama é redesenhado e enquadrado, e a
  seleção limpa (feature 001, FR-006).
- A pessoa selecionada está num ramo fechado da árvore e é selecionada a partir do diagrama: os
  antecessores abrem-se e a linha é deslocada até ficar visível.
- O painel flutuante perto do fundo do ecrã não fica cortado: é reposicionado para ficar visível.
- Zoom muito afastado ou muito aproximado: há limites mínimo e máximo, para o diagrama não
  desaparecer nem ficar ilegível.

## Requirements _(mandatory)_

### Functional Requirements

**Árvore: aspeto (referência p360-app)**

- **FR-001**: Todas as linhas da árvore MUST ter a mesma altura fixa (referência: 30 px), com o texto
  numa só linha cortado com reticências.
- **FR-002**: A indentação MUST aumentar um passo fixo por nível de profundidade (referência:
  40 px).
- **FR-003**: Quem tem subordinados MUST ter um botão de seta (› fechado, ˅ aberto). As folhas
  MUST reservar o mesmo espaço, sem seta, para os nomes ficarem alinhados.
- **FR-004**: Cada linha MUST mostrar, por esta ordem: seta (ou espaço), ícone, nome, cargo
  (com menos ênfase) e, se houver clientes, um indicador com o número de clientes.
- **FR-005**: O ícone MUST distinguir quem tem subordinados (chefia) de quem não tem (contribuidor
  individual).
- **FR-006**: Ao passar o rato, a linha MUST ter um fundo leve. A linha selecionada MUST ter um fundo
  mais forte e uma barra de destaque à esquerda (cor de destaque do p360-app, `#0096ad`), sem alterar
  as dimensões nem a posição do conteúdo.
- **FR-007**: Ao passar o rato, ou com o foco do teclado, sobre o ícone ou o nome, MUST aparecer um
  painel flutuante com "Nome", "Cargo" e "Clientes" (ou "Sem clientes"). O painel MUST desaparecer
  ao sair e MUST ficar sempre dentro do ecrã.
- **FR-008**: Sem estrutura carregada, a árvore MUST mostrar "Sem dados disponíveis".
- **FR-009**: A árvore MUST ser navegável por teclado (setas para mover, abrir e fechar; Enter para
  selecionar) e anunciar a estrutura hierárquica a tecnologias de apoio (nível, aberto/fechado).

**Diagrama (só de leitura)**

- **FR-010**: O diagrama MUST mostrar cada pessoa como uma caixa com o nome e o cargo, e nada mais. Os
  clientes MUST NOT aparecer na caixa nem como caixas próprias.
- **FR-011**: O diagrama MUST ter uma ligação de cada chefe para cada subordinado direto.
- **FR-012**: As posições MUST ser calculadas automaticamente: a raiz no topo e cada nível numa
  faixa horizontal abaixo do anterior. As posições MUST NOT ser guardadas.
- **FR-013**: O utilizador MUST poder aproximar e afastar (roda do rato e gesto de pinça) e deslocar a
  vista (arrastando o fundo), dentro de limites mínimo e máximo de zoom.
- **FR-014**: Um botão "Enquadrar" MUST ajustar a vista para mostrar a organização inteira.
- **FR-015**: O utilizador MUST NOT poder mover caixas, criar ou apagar ligações, nem selecionar
  várias caixas por arrasto.
- **FR-016**: Ao carregar uma estrutura, o diagrama MUST ser desenhado de raiz e enquadrado.

**Sincronização**

- **FR-017**: Há uma única seleção para a árvore, o breadcrumb, o painel de detalhe e o diagrama.
- **FR-018**: Quando a seleção muda fora do diagrama, este MUST centrar a pessoa selecionada com uma
  animação curta (≤ 0,5 s), destacá-la e destacar as caixas e ligações do caminho até à raiz.
- **FR-019**: Clicar numa caixa do diagrama MUST selecionar essa pessoa. A árvore MUST abrir os
  antecessores e deslocar-se até a linha estar visível, e o breadcrumb e o painel MUST ser
  atualizados.
- **FR-020**: Clicar no fundo do diagrama MUST NOT alterar a seleção.
- **FR-021**: Com uma pesquisa ativa, o diagrama MUST esbater as pessoas e ligações fora do
  resultado, sem as esconder nem as reposicionar.

**Disposição da página**

- **FR-022**: A página MUST ter a árvore numa barra lateral à esquerda, sempre visível, como no
  p360-app, e o diagrama na área principal. O painel de detalhe MUST ficar fechado por defeito e,
  quando aberto, ocupa uma coluna à direita, ao lado do diagrama, que encolhe sem ficar tapado.
  Não há tabs. Esta decisão substitui as tabs "Lista"/"Grafo" do handoff §4.6 e o painel sempre
  visível da feature 001.
- **FR-023**: O header (carregamento e pesquisa) e o breadcrumb MUST ficar sempre visíveis por cima
  da árvore, do diagrama e do painel.
- **FR-027**: Selecionar uma pessoa (clique no diagrama, na árvore ou no breadcrumb) MUST abrir o
  painel de detalhe com essa pessoa. O botão ✕ MUST fechar o painel sem limpar a seleção: a pessoa
  continua destacada na árvore e no diagrama. Carregar uma estrutura nova MUST fechar o painel.

**Painel de detalhe: conteúdo**

- **FR-028**: O painel MUST mostrar o nome, o cargo, a lista de clientes (ou "Sem clientes"), o chefe direto
  (clicável, ou "—" na raiz), a lista dos subordinados diretos (cada um clicável, selecionando essa pessoa)
  e o total de pessoas abaixo na hierarquia (todos os níveis).
- **FR-029**: Cada pessoa MAY ter no ficheiro um campo opcional `info`: um objeto com valores de texto (ex.:
  `{ "Email": "ana@empresa.pt", "Telefone": "…" }`). Quando existe e não está vazio, o painel MUST mostrar os
  pares chave → valor pela ordem do ficheiro, numa secção "Informação". A validação do carregamento
  (contrato da 001) MUST rejeitar `info` com valores que não sejam texto.
- **FR-026**: A árvore lateral MUST ter a sua própria barra de deslocamento, sem deslocar o diagrama
  nem o painel. O diagrama MUST ocupar todo o espaço que sobra ao centro e adaptar-se quando a
  janela muda de tamanho.

**Breadcrumb: aspeto (referência p360-app)**

- **FR-024**: Cada item do breadcrumb MUST ser um botão compacto com um ícone pequeno (o mesmo
  critério do FR-005) e o texto `Nome (Cargo)`, com o separador › entre itens.
- **FR-025**: Itens com texto longo MUST ser cortados com reticências, com o texto completo
  disponível ao passar o rato.
- **FR-030** _(acrescentado a 2026-12-04, pedido do utilizador)_: O diagrama MUST ter um botão "Empilhar
  subordinados", que liga e desliga uma vista. Nessa vista, as pessoas sem equipa de um mesmo chefe ficam numa
  coluna vertical por baixo dele, ligadas por uma linha lateral, em vez de lado a lado. Os chefes com equipas
  continuam lado a lado. Por omissão a vista está desligada; a escolha fica guardada neste browser. Mudar de vista
  volta a enquadrar o diagrama e mantém a seleção.

### Key Entities

- **Pessoa**: a mesma entidade da feature 001. Na árvore é uma linha, no diagrama é uma caixa. Ganha o
  atributo opcional `info` (chave → valor, ambos texto), que só aparece no painel de detalhe.
- **Ligação hierárquica**: a relação chefe → subordinado direto. É derivada da estrutura e não tem
  dados próprios.
- **Seleção**: no máximo uma pessoa, partilhada por todas as vistas (feature 001).
- **Estado visual do diagrama**: o zoom e a posição da vista. É efémero e não é guardado.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Um utilizador habituado ao p360-app identifica abrir/fechar, seleção e painel
  flutuante na árvore sem explicação, à primeira tentativa.
- **SC-002**: Para uma organização de 500 pessoas, o diagrama fica visível e enquadrado em menos de
  2 segundos depois de carregar a estrutura.
- **SC-003**: Depois de clicar numa caixa do diagrama, a árvore, o breadcrumb e o painel mostram a
  mesma pessoa em menos de 0,5 s, em 100% dos casos.
- **SC-004**: Em 100% das tentativas de arrastar caixas, nenhuma muda de posição.
- **SC-005**: Com o exemplo, a partir de qualquer zoom ou posição, "Enquadrar" mostra as 9 caixas
  inteiras na área visível.
- **SC-006**: A altura das linhas da árvore é igual para todas as pessoas, sejam quais forem o
  comprimento do nome, os clientes ou o nível.

## Assumptions

- Escala: a mesma da feature 001 (até ~2000 pessoas). A árvore não precisa de virtual scroll na v1,
  ao contrário do p360-app. A altura fixa das linhas mantém essa porta aberta.
- Ícones: dois ícones genéricos (chefia / contribuidor individual) do conjunto de ícones da
  aplicação. Não se reutilizam os ícones de negócio do p360-app (location, CPE, access), que não se
  aplicam.
- Do p360-app **não** se trazem: o duplo clique para navegar, o carregamento parcial com spinner,
  o skeleton, as cores de pertença (vermelho/verde/amarelo) nem os indicadores de partilha ou cloud.
  Os dados estão todos em memória, e esses conceitos não existem aqui.
- O diagrama é desenhado de cima para baixo. Se o resultado ficar ilegível em organizações largas,
  a escolha de outro algoritmo de disposição decide-se no plan (handoff §4.5) e não altera esta spec.
- Cores do diagrama: a de destaque é a do p360-app (`#0096ad`). Para o esbatido usa-se uma opacidade
  reduzida.
- `info` não entra na pesquisa: a pesquisa continua a procurar no nome, no cargo e nos clientes (feature 001).
  Como o `info` chega a partir do draw.io é decidido na feature 003.
- O comportamento funcional da árvore (pesquisa, destaque do termo, breadcrumb e painel de detalhe)
  é o da feature 001 e não é redefinido aqui.
