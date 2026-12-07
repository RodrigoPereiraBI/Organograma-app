# Feature Specification: Menu de empresas pré-definidas

**Feature Branch**: `006-company-catalog-menu`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "eu gostaria de ter um menu com algumas companhias já definidas, por enquanto ainda não tenho mais dados mas eu sei que vamos ter N empresas aqui dispostas e eu gostava de ter um menu que permitisse escolher entre elas de forma facil para que, on the go, seja simples e intuitivo de ver qualquer empresa"

## Contexto

Com a feature 004, o utilizador pode ter várias empresas abertas, mas cada uma tem de ser carregada primeiro
(ficheiro, texto colado ou exemplo). A escolha é feita num seletor simples, que só mostra o que já foi
carregado neste browser.

O utilizador quer outra coisa: um conjunto de empresas que já vem com a aplicação, que vai crescer (N empresas),
e um menu onde as encontra e abre num instante, sem procurar ficheiros. Hoje só existe uma empresa de exemplo;
as outras serão acrescentadas mais tarde, sem mudar a forma de as escolher.

## Clarifications

### Session 2026-12-07

- Q: "On the go" quer dizer usar a aplicação no telemóvel? → A: sim, mas nesta feature só o menu de empresas
  tem de funcionar bem com toque e em ecrãs pequenos; a aplicação toda no telemóvel fica para uma feature
  seguinte (007).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Abrir uma empresa pré-definida a partir do menu (Priority: P1)

O utilizador abre a aplicação, abre o menu de empresas, vê a lista das empresas que já vêm com a aplicação e
escolhe uma. A árvore, o diagrama e o detalhe passam a mostrar essa empresa, sem ter carregado nenhum ficheiro.

**Why this priority**: é o pedido em si: ver qualquer empresa sem a ter de carregar.

**Independent Test**: num browser sem nada guardado, abrir a aplicação, abrir o menu e escolher a empresa de
exemplo; a hierarquia aparece completa, sem uploads.

**Acceptance Scenarios**:

1. **Given** a aplicação aberta pela primeira vez, **When** o utilizador abre o menu de empresas, **Then** vê
   todas as empresas pré-definidas, pelo nome, por ordem alfabética.
2. **Given** o menu aberto, **When** o utilizador escolhe uma empresa, **Then** essa empresa passa a ser a
   empresa vista e o menu fecha.
3. **Given** a empresa X a ser vista, **When** o utilizador olha para o topo da página, **Then** vê o nome da
   empresa X e sabe que é por ali que muda de empresa.
4. **Given** uma nova empresa acrescentada às pré-definidas por quem mantém a aplicação, **When** o utilizador
   abre a aplicação, **Then** a nova empresa aparece no menu sem mais nenhuma mudança.

---

### User Story 2 - Encontrar a empresa certa quando há muitas (Priority: P2)

Com dezenas de empresas, o utilizador escreve parte do nome no menu e a lista fica só com as empresas que
correspondem. Escolhe com um toque ou com o teclado.

**Why this priority**: com 3 empresas, uma lista chega; com N empresas, sem filtro, o menu deixa de ser rápido.

**Independent Test**: com 30 empresas no menu, escrever 3 letras do nome de uma delas; a empresa aparece entre
os resultados e abre-se com uma ação.

**Acceptance Scenarios**:

1. **Given** o menu aberto, **When** o utilizador escreve "ac", **Then** a lista mostra só as empresas cujo nome
   contém "ac", sem distinguir maiúsculas nem acentos.
2. **Given** um filtro sem resultados, **Then** o menu diz que nenhuma empresa corresponde.
3. **Given** o menu aberto, **When** o utilizador usa só o teclado (setas, Enter, Escape), **Then** consegue
   filtrar, escolher e fechar o menu sem rato.

---

### User Story 3 - As empresas carregadas pelo utilizador no mesmo menu (Priority: P3)

As empresas que o utilizador carregou (feature 004) aparecem no mesmo menu, junto das pré-definidas, e
distinguem-se delas. Assim há um único sítio para mudar de empresa.

**Why this priority**: evita dois seletores diferentes; o uso principal (P1) funciona sem isto.

**Independent Test**: carregar um ficheiro `beta.json`; o menu mostra "beta" marcada como carregada pelo
utilizador, e as pré-definidas continuam lá.

**Acceptance Scenarios**:

1. **Given** empresas pré-definidas e uma empresa carregada pelo utilizador, **When** o menu abre, **Then** as
   duas aparecem, e a carregada pelo utilizador tem uma marca que a distingue.
2. **Given** uma empresa carregada pelo utilizador, **When** o utilizador a remove, **Then** sai do menu; as
   pré-definidas não têm opção de remover.
3. **Given** uma empresa pré-definida "acme", **When** o utilizador carrega um ficheiro `acme.json`, **Then** o
   menu mostra uma só "acme", com a versão carregada pelo utilizador; se a remover, volta a ver-se a pré-definida.

---

### Edge Cases

- Uma empresa pré-definida com dados inválidos: não aparece no menu (ou aparece como indisponível) e as outras
  funcionam; o utilizador é avisado de qual falhou só se a tentar abrir.
- A lista de empresas pré-definidas não está disponível (ex.: falha ao obter a lista): a aplicação continua a
  funcionar com as empresas carregadas pelo utilizador e com o carregamento de ficheiros, e avisa.
- Nenhuma empresa pré-definida e nenhuma carregada: aparece o estado vazio de hoje, com o carregamento de ficheiro.
- Ecrã pequeno (ex.: 375px de largura): o menu abre, filtra e escolhe com toque, sem sair do ecrã; o resto da
  página pode continuar a não caber (feature seguinte).
- Nomes longos: o nome completo fica legível no menu (quebra de linha ou tooltip), sem empurrar o resto do topo.
- 100 ou mais empresas: o menu continua a abrir e a filtrar sem demora visível.
- Abrir de novo a empresa que já está a ser vista: o menu fecha e nada muda (a seleção mantém-se).

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: A aplicação MUST trazer um catálogo de empresas pré-definidas, disponível sem o utilizador
  carregar ficheiros. Hoje o catálogo tem a empresa de exemplo.
- **FR-002**: Acrescentar uma empresa ao catálogo MUST exigir só acrescentar os dados dessa empresa e o seu nome
  ao catálogo, sem mudar o comportamento da aplicação.
- **FR-003**: O topo da página MUST mostrar o nome da empresa vista e dar acesso ao menu de empresas com uma ação.
- **FR-004**: O menu MUST listar as empresas do catálogo e as carregadas pelo utilizador, por ordem alfabética,
  e marcar as carregadas pelo utilizador.
- **FR-005**: O menu MUST ter um filtro por nome que ignora maiúsculas e acentos.
- **FR-006**: Escolher uma empresa no menu MUST torná-la a empresa vista e fechar o menu. Uma empresa do catálogo
  só é obtida quando é escolhida pela primeira vez.
- **FR-007**: O menu MUST poder ser usado só com o teclado e MUST ter nomes acessíveis para leitores de ecrã.
- **FR-008**: O menu MUST ser usável com toque em ecrãs pequenos: alvos de toque com tamanho confortável,
  lista com scroll e sem transbordar a largura do ecrã. Adaptar o resto da aplicação (árvore, diagrama, detalhe,
  topo) a ecrãs pequenos está fora do âmbito desta feature (fica para uma feature seguinte).
- **FR-009**: As empresas do catálogo MUST NOT poder ser removidas. As carregadas pelo utilizador continuam a
  poder ser removidas (feature 004).
- **FR-010**: Uma empresa carregada pelo utilizador com o mesmo nome de uma do catálogo MUST sobrepor-se a ela
  enquanto existir; ao removê-la, volta a ver-se a do catálogo.
- **FR-011**: A pesquisa de pessoas em todas as empresas (feature 004, FR-007) abrange as empresas do catálogo
  que já foram abertas nesta sessão e as carregadas pelo utilizador.
- **FR-012**: Os dados do catálogo MUST ser validados como qualquer outro input; uma empresa inválida MUST NOT
  impedir o uso das outras.
- **FR-013**: Ao reabrir a aplicação, MUST ver-se a última empresa vista, se ainda existir; senão, a primeira do
  menu.

### Key Entities

- **Catálogo**: a lista de empresas que vem com a aplicação. Cada entrada tem o nome da empresa e onde estão os
  seus dados.
- **Empresa**: igual à feature 004, agora com uma origem: catálogo ou carregada pelo utilizador.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A partir de qualquer ecrã, o utilizador abre uma empresa do catálogo com no máximo 2 ações
  (abrir o menu e escolher), em menos de 5 segundos.
- **SC-002**: Com 100 empresas no catálogo, encontrar uma pelo nome demora menos de 5 segundos (escrever no
  filtro e escolher).
- **SC-003**: Acrescentar uma empresa ao catálogo não exige alterar a lógica da aplicação; a nova empresa
  aparece no menu ao reabrir a aplicação.
- **SC-004**: Um utilizador novo, sem explicação, encontra o menu e muda de empresa à primeira tentativa.
- **SC-005**: Uma empresa do catálogo com dados inválidos não impede o uso de nenhuma outra, em 100% dos casos
  testados.

## Assumptions

- Quem mantém a aplicação acrescenta empresas ao catálogo juntando os ficheiros à aplicação; não há interface
  para gerir o catálogo, nem servidor (constituição, princípio II).
- Os ficheiros do catálogo usam os formatos que já existem (JSON aninhado ou export do draw.io).
- As empresas do catálogo não são guardadas no browser: vêm sempre do catálogo, que é a fonte atual. Guarda-se
  só a última empresa vista (FR-013).
- O seletor e o botão de remover da feature 004 são substituídos por este menu; o carregamento de ficheiros
  e de texto colado continua igual.
- Os dados do catálogo ficam visíveis a quem tiver acesso à aplicação; o catálogo não deve ter dados que não
  possam ser vistos por todos os utilizadores.
- Fora de âmbito: a disposição da aplicação inteira em ecrãs pequenos (árvore, diagrama, detalhe, topo); fica
  para uma feature seguinte, que pode reutilizar este menu.
- O botão "exemplo" atual deixa de ser necessário, porque a empresa de exemplo passa a estar no catálogo.
- Provavelmente exige uma emenda PATCH/MINOR à constituição (princípio II enumera as entradas de JSON: upload,
  texto colado e exemplo; passa a incluir o catálogo).
