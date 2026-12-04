# Feature Specification: Várias empresas ao mesmo tempo

**Feature Branch**: `004-multi-company`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: User description: "Esta app deve suportar várias árvores ao mesmo tempo; cada árvore representa uma empresa cuja hierarquia quero ter"

## Contexto

Hoje a aplicação tem uma única árvore: cada carregamento (ficheiro, texto colado ou exemplo) substitui a
anterior. O utilizador acompanha a hierarquia de várias empresas e quer tê-las todas abertas na mesma sessão,
cada uma com a sua árvore, sem perder as outras quando carrega uma nova.

## Clarifications

### Session 2026-12-04

- Q: Como se apresentam as empresas? → A: uma empresa de cada vez, escolhida num seletor; a árvore, o
  breadcrumb, o diagrama e o detalhe mostram só a empresa escolhida.
- Q: As empresas ficam guardadas entre sessões? → A: sim, só neste browser, até o utilizador as remover
  (exige emendar a constituição, princípio II).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Carregar várias empresas e mudar entre elas (Priority: P1)

O utilizador carrega o organograma da empresa A e depois o da empresa B. As duas ficam disponíveis, cada uma
identificada pelo seu nome, e o utilizador passa de uma para a outra sem as voltar a carregar.

**Why this priority**: é o pedido em si. Sem isto, a aplicação continua limitada a uma empresa.

**Independent Test**: carregar dois ficheiros diferentes; as duas empresas aparecem com o seu nome e a
hierarquia de cada uma continua completa e correta.

**Acceptance Scenarios**:

1. **Given** a empresa A carregada, **When** o utilizador carrega o ficheiro da empresa B, **Then** a empresa A
   continua disponível e a empresa B é acrescentada.
2. **Given** as empresas A e B carregadas, **When** o utilizador escolhe a empresa A, **Then** a árvore, o
   breadcrumb, o diagrama e o painel de detalhe mostram apenas pessoas da empresa A.
3. **Given** uma empresa carregada a partir do ficheiro `acme.json`, **Then** a empresa chama-se "acme".
4. **Given** as empresas A e B, **When** o utilizador carrega outra versão do ficheiro da empresa A (o mesmo
   nome), **Then** a empresa A é substituída pela nova versão e a empresa B fica igual.

---

### User Story 2 - Remover uma empresa (Priority: P2)

O utilizador deixa de precisar de uma empresa e retira-a da lista, sem afetar as outras.

**Why this priority**: sem remover, a lista só cresce até se recarregar a página. É útil, mas não bloqueia o
uso principal.

**Independent Test**: com 3 empresas carregadas, remover uma; ficam as outras 2, intactas.

**Acceptance Scenarios**:

1. **Given** as empresas A, B e C, **When** o utilizador remove B, **Then** ficam A e C, sem mudanças.
2. **Given** a empresa que está a ser vista, **When** o utilizador a remove, **Then** passa a ver-se outra
   empresa da lista, ou o estado vazio se não restar nenhuma.

---

### User Story 3 - Encontrar uma pessoa sem saber em que empresa está (Priority: P3)

O utilizador pesquisa um nome, cargo ou cliente e encontra resultados, mesmo que a pessoa esteja noutra
empresa que não a que está a ver.

**Why this priority**: acelera a navegação com muitas empresas, mas também se consegue procurar empresa a
empresa.

**Independent Test**: com as empresas A e B, pesquisar um nome que só existe em B, estando a ver A; o resultado
é encontrado e indica que é da empresa B.

**Acceptance Scenarios**:

1. **Given** as empresas A e B, **When** o utilizador pesquisa um termo que existe nas duas, **Then** os
   resultados de cada empresa aparecem, identificados pela empresa.

---

### Edge Cases

- Ficheiro inválido: a mensagem de erro aparece e nenhuma empresa carregada é alterada (nem acrescentada nem
  substituída).
- Duas empresas com o mesmo `id` de pessoa (ex.: as duas têm `"ceo"`): é válido, porque os ids só têm de ser
  únicos dentro de cada empresa.
- Texto colado ou o exemplo, sem nome de ficheiro: a empresa recebe o nome da pessoa no topo da hierarquia
  (ex.: "Ana Silva"); se esse nome já existir, a empresa é substituída, como num ficheiro com o mesmo nome.
- Export do draw.io com várias pessoas sem chefe: continua a criar "Organização" dentro dessa empresa (feature
  003); o nome da empresa vem do ficheiro.
- Avisos do draw.io: dizem respeito ao último carregamento e desaparecem no carregamento seguinte.
- Muitas empresas (20 ou mais): a lista continua utilizável, com os nomes legíveis.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Carregar um ficheiro, texto colado ou o exemplo MUST acrescentar uma empresa às que já estão
  carregadas, em vez de as substituir.
- **FR-002**: Cada empresa MUST ter um nome: o nome do ficheiro sem a extensão, ou, sem ficheiro, o nome da
  pessoa no topo da hierarquia.
- **FR-003**: Carregar uma empresa com um nome que já existe MUST substituir só essa empresa.
- **FR-004**: Vê-se uma empresa de cada vez, escolhida num seletor que lista todas as empresas carregadas pelo
  nome. Uma empresa acabada de carregar passa a ser a empresa vista.
- **FR-005**: A árvore, o breadcrumb, o diagrama e o painel de detalhe MUST nunca misturar pessoas de empresas
  diferentes numa mesma hierarquia.
- **FR-006**: O utilizador MUST poder remover uma empresa. A remoção não altera as outras.
- **FR-007**: A pesquisa MUST abranger todas as empresas carregadas e indicar a empresa de cada resultado.
  Escolher um resultado de outra empresa muda o seletor para essa empresa e seleciona a pessoa.
- **FR-008**: Os ids de pessoas MUST ser únicos dentro de cada empresa, mas podem repetir-se entre empresas.
- **FR-009**: As empresas carregadas MUST ficar guardadas neste browser e reaparecer ao recarregar ou reabrir a
  página, até serem removidas. Os dados não saem do computador do utilizador.
- **FR-011**: Se os dados guardados estiverem ilegíveis ou inválidos, a aplicação MUST arrancar normalmente,
  ignorar as empresas afetadas e avisar quais foram ignoradas.
- **FR-012**: Se não houver espaço para guardar, a empresa continua carregada nesta sessão e o utilizador MUST
  ser avisado de que não ficou guardada.
- **FR-010**: Um carregamento falhado MUST NOT alterar nenhuma empresa já carregada.

### Key Entities

- **Empresa**: uma hierarquia com nome. Tem uma única pessoa no topo (a raiz, que pode ser a "Organização"
  virtual da feature 003) e as suas pessoas. O nome identifica-a na lista e decide a substituição (FR-003).
- **Pessoa**: igual às features 001–003. Pertence a exatamente uma empresa.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Com 2 empresas carregadas, o utilizador passa de uma para a outra em menos de 2 segundos e com
  uma só ação.
- **SC-002**: Com 10 empresas de 200 pessoas cada (2000 pessoas no total), carregar, mudar de empresa e
  pesquisar respondem em menos de 1 segundo.
- **SC-003**: Em 100% dos casos testados, carregar ou remover uma empresa deixa as outras exatamente iguais.
- **SC-004**: Um resultado de pesquisa noutra empresa leva o utilizador à pessoa, já na hierarquia certa, com
  um clique.
- **SC-005**: Depois de recarregar a página, 100% das empresas que estavam carregadas reaparecem, sem as voltar
  a carregar.

## Assumptions

- O nome da empresa não é editável na aplicação; para mudar o nome, muda-se o nome do ficheiro e volta-se a
  carregar.
- A seleção é de uma pessoa de cada vez, em qualquer empresa. Mudar de empresa pode limpar a seleção.
- As empresas são independentes: não há pessoas partilhadas nem ligações entre empresas.
- Os formatos de entrada (aninhado e draw.io) não mudam; um ficheiro continua a ter uma empresa.
- Continua sem backend nem autenticação. Guardar no browser exige emendar o princípio II da constituição
  (de "sem persistência" para "persistência só local, no browser").
- A empresa vista e a seleção não precisam de ser guardadas; ao reabrir, vê-se a primeira empresa da lista.
- Guarda-se a hierarquia já convertida; os avisos do draw.io não se guardam.
