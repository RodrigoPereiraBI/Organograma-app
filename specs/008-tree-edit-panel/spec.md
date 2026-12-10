# Feature Specification: Edição da árvore no painel esquerdo

**Feature Branch**: `008-tree-edit-panel`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "002: Edição da árvore no painel esquerdo. Permitir editar a árvore do organograma a partir do painel lateral esquerdo: adicionar, editar e remover nós, e mudar um nó de posição na hierarquia (alterar a chefia). A edição aplica-se à organização que está aberta. Os campos editáveis incluem nome, cargo, telefone, email e os restantes campos de detalhe."

## Contexto

Hoje o organograma só mostra o que vem do ficheiro carregado. Para corrigir um nome, acrescentar uma pessoa ou
mudar quem reporta a quem, o utilizador tem de editar o ficheiro à mão e voltar a carregá-lo. A feature 007 trouxe
o telefone, o email e a categoria, mas também só a partir do ficheiro.

O utilizador quer editar a organização aberta diretamente na aplicação, no painel de detalhe (direito): acrescentar,
corrigir, remover e mudar de chefia. O diagrama acompanha as alterações de imediato.

A feature 005 (adiada) previa editar contactos, clientes e campos livres no painel de detalhe. Esta feature cobre
essa edição e acrescenta a edição da estrutura, por isso substitui a parte de edição da 005 (ver Assumptions).

## Clarifications

### Session 2026-12-10

- Q: Quem pode editar? → A: todos, mas só depois de ligar um "modo de edição" (opção B). Não é segurança: serve
  para manter a leitura limpa e evitar edições por engano.
- Q: Ao voltar a carregar o ficheiro de origem de uma organização editada, o que acontece às edições? → A: mantêm-se
  por cima do ficheiro novo (opção B). As regras estão no FR-014.
- Q: O editor pode descarregar a organização editada? → A: sim, nesta feature (opção A), como ficheiro JSON.
- Pedido de alteração (depois da 1.ª implementação): a edição passa do painel esquerdo para o **painel direito** (detalhe).
  Em modo de edição, os campos visíveis tornam-se editáveis no próprio sítio; ao guardar, o painel volta à leitura e
  mostra os valores editados. O FR-001 foi atualizado.
- Pedido de alteração: retirar o "modo de edição" (eram precisos 2 cliques para editar). Os botões de edição do
  painel direito ficam sempre disponíveis. O FR-004 foi atualizado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Adicionar uma pessoa por baixo de outra (Priority: P1)

Na árvore, o editor escolhe uma pessoa e pede para lhe acrescentar um subordinado. Preenche pelo menos o nome
(e, se quiser, o cargo, os contactos e os outros campos) e guarda. A pessoa nova aparece na árvore, por baixo da
chefia escolhida, e no diagrama.

**Why this priority**: acrescentar quem falta é a edição mais comum de um organograma.

**Independent Test**: escolher uma pessoa, acrescentar "Carla Mendes, Analista" por baixo e guardar. A Carla aparece
na árvore e no diagrama como subordinada dessa pessoa, e continua lá depois de recarregar a página.

**Acceptance Scenarios**:

1. **Given** uma pessoa na árvore, **When** o editor acrescenta um subordinado com nome e cargo e guarda, **Then** a
   pessoa nova aparece por baixo dela, no fim da lista de subordinados, na árvore e no diagrama.
2. **Given** o formulário de uma pessoa nova sem nome, **When** o editor tenta guardar, **Then** vê uma mensagem
   junto ao campo e nada é acrescentado.
3. **Given** o formulário de uma pessoa nova, **When** o editor cancela, **Then** nada muda.
4. **Given** uma pessoa acrescentada, **When** a página é recarregada, **Then** ela continua lá.

---

### User Story 2 - Corrigir os dados de uma pessoa (Priority: P1)

O editor escolhe uma pessoa na árvore e corrige os dados: nome, cargo, telefone, email, clientes e campos livres
("Informação"). Ao guardar, a árvore, o diagrama, o painel de detalhe e a pesquisa passam a mostrar os dados novos.

**Why this priority**: corrigir dados errados ou desatualizados é tão frequente como acrescentar pessoas, e é a
forma de completar os contactos que o ficheiro não traz.

**Independent Test**: mudar o cargo de uma pessoa e acrescentar-lhe um email. A árvore e o diagrama mostram o cargo
novo, o painel de detalhe mostra o email clicável, e a pesquisa pelo cargo novo encontra a pessoa.

**Acceptance Scenarios**:

1. **Given** uma pessoa, **When** o editor muda o nome e o cargo e guarda, **Then** a árvore, o diagrama, o
   breadcrumb e o painel de detalhe mostram os valores novos.
2. **Given** uma pessoa, **When** o editor escreve um email com formato inválido (ex.: "ana@") e tenta guardar,
   **Then** vê uma mensagem junto ao campo e nada é guardado.
3. **Given** uma pessoa, **When** o editor apaga o telefone e guarda, **Then** o painel deixa de mostrar o telefone,
   sem rótulos vazios.
4. **Given** uma pessoa, **When** o editor acrescenta o cliente "ACME" e guarda, **Then** a pesquisa por "ACME"
   encontra-a.
5. **Given** uma edição a meio, **When** o editor cancela, **Then** os dados ficam como estavam.
6. **Given** a organização aberta, **When** o editor muda a categoria da organização, **Then** o menu de organizações
   passa a mostrá-la no grupo dessa categoria.

---

### User Story 3 - Remover uma pessoa (Priority: P1)

O editor remove uma pessoa da árvore. Se ela não tiver subordinados, basta confirmar. Se tiver, o sistema pergunta
o que fazer aos subordinados: passá-los para a chefia da pessoa removida, ou removê-los também.

**Why this priority**: saídas e reorganizações acontecem com frequência, e uma remoção errada pode apagar uma equipa
inteira. Por isso a escolha tem de ser explícita.

**Independent Test**: remover uma pessoa com dois subordinados e escolher "reatribuir". A pessoa desaparece e os dois
subordinados passam a estar por baixo da antiga chefia dela. Repetir com "remover tudo": a pessoa e toda a equipa
abaixo desaparecem.

**Acceptance Scenarios**:

1. **Given** uma pessoa sem subordinados, **When** o editor a remove e confirma, **Then** ela desaparece da árvore e
   do diagrama.
2. **Given** uma pessoa com subordinados, **When** o editor a remove, **Then** o sistema mostra quantas pessoas estão
   abaixo dela e pede uma escolha: reatribuir à chefia dela ou remover em cascata.
3. **Given** essa pergunta, **When** o editor escolhe reatribuir, **Then** os subordinados diretos passam para a
   chefia da pessoa removida, cada um com a sua equipa intacta.
4. **Given** essa pergunta, **When** o editor escolhe remover em cascata, **Then** a pessoa e todas as pessoas abaixo
   dela desaparecem.
5. **Given** essa pergunta, **When** o editor cancela, **Then** nada muda.
6. **Given** a pessoa no topo da organização, **When** o editor tenta removê-la, **Then** a ação não está disponível.
7. **Given** que a pessoa removida estava selecionada, **When** a remoção acontece, **Then** a seleção passa para a
   chefia dela e o painel de detalhe não mostra uma pessoa que já não existe.

---

### User Story 4 - Mudar uma pessoa de chefia (Priority: P2)

O editor escolhe uma pessoa e pede para a mudar de chefia. Escolhe a nova chefia numa lista das pessoas da
organização. A pessoa passa para baixo da nova chefia, com toda a sua equipa.

**Why this priority**: reorganizações são menos frequentes do que acrescentar, corrigir ou remover. Também dá para
fazer, com mais trabalho, removendo e voltando a acrescentar.

**Independent Test**: mudar a chefia de uma pessoa com subordinados. Ela e a sua equipa aparecem por baixo da nova
chefia, na árvore e no diagrama.

**Acceptance Scenarios**:

1. **Given** uma pessoa com equipa, **When** o editor escolhe uma nova chefia e confirma, **Then** a pessoa e toda a
   equipa passam para baixo da nova chefia, no fim da lista de subordinados.
2. **Given** a lista de chefias possíveis, **When** o editor a abre, **Then** a própria pessoa, as pessoas abaixo dela
   e a chefia atual não aparecem como opção (não se podem criar ciclos).
3. **Given** a pessoa no topo da organização, **When** o editor a escolhe, **Then** a ação de mudar de chefia não está
   disponível.

---

### Edge Cases

- **Ciclos**: nenhuma operação pode pôr uma pessoa por baixo de si mesma ou de alguém da sua equipa (FR-003). A
  interface não oferece essas opções, e o sistema recusa-as se, mesmo assim, chegarem a ser pedidas.
- **Pesquisa ativa**: a árvore pode estar filtrada enquanto se edita. Depois de guardar, o filtro é aplicado aos dados
  novos. Uma pessoa acrescentada que não corresponda à pesquisa não aparece até a pesquisa ser limpa, e o editor vê
  um aviso a dizer isso.
- **Raiz virtual "Organização"** (draw.io com várias pessoas no topo, feature 003): não é uma pessoa. Pode receber
  subordinados, mas não se edita nem se remove.
- **Nomes repetidos**: duas pessoas podem ter o mesmo nome (são pessoas diferentes). Na lista de chefias, o cargo
  aparece ao lado do nome para as distinguir.
- **Clientes repetidos** (ignorando maiúsculas e espaços nas pontas): ficam um só.
- **Campo livre sem nome, ou dois com o mesmo nome**: mensagem junto ao campo e não se guarda até ser corrigido.
- **Valores longos**: aceites. A árvore corta-os de forma legível; o painel de detalhe mostra-os com quebra de linha.
- **Remover a pessoa selecionada durante uma edição dela**: a edição é cancelada.
- **Trocar de organização com uma edição a meio**: o sistema avisa que a edição não guardada se perde e pede
  confirmação.
- **Ficheiro novo que muda o mesmo campo que o editor mudou**: o valor editado prevalece (FR-014). Para ver o valor
  do ficheiro, o editor volta a escrevê-lo, ou descarta as edições (FR-016).
- **Ficheiro novo que remove a chefia de uma pessoa acrescentada**: a pessoa acrescentada vai para baixo da pessoa do
  topo, com aviso.
- **Draw.io com caixas recriadas** (identificadores novos): as edições já não reconhecem essas pessoas. Ficam por
  aplicar, com aviso, mesmo que os nomes sejam iguais.
- **Organização removida do menu**: as suas edições são removidas também.
- **Sem espaço no browser para guardar**: a alteração fica visível nesta sessão e o editor vê o aviso que já existe
  (feature 004).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A edição de uma pessoa MUST fazer-se no painel de detalhe (direito): com Editar, os campos visíveis
  (nome, cargo, contactos, clientes, informação) tornam-se editáveis no próprio sítio, e as ações acrescentar, mudar
  chefia e remover ficam no topo do painel. As ações da organização (categoria, descarregar, descartar) ficam no
  cabeçalho. Ao guardar, o painel volta à leitura e mostra os valores editados. Depois de guardar, a árvore, o
  diagrama, o breadcrumb, o painel de detalhe e a pesquisa MUST mostrar os dados novos de imediato, sem recarregar.
- **FR-002**: Remover uma pessoa MUST pedir confirmação. Se a pessoa tiver subordinados, o sistema MUST mostrar
  quantas pessoas estão abaixo dela e pedir uma escolha: reatribuir os subordinados diretos à chefia da pessoa
  removida, ou remover em cascata. Cancelar MUST não alterar nada.
- **FR-003**: Nenhuma operação MUST criar ciclos na hierarquia: uma pessoa nunca pode ficar por baixo de si mesma
  ou de alguém da sua equipa.
- **FR-004**: Qualquer pessoa que use a aplicação pode editar. Não há modo de edição: os botões de edição estão sempre
  no painel de detalhe (alteração pedida pelo utilizador, que substitui a resposta 1B; ver Clarifications).
- **FR-005**: O editor MUST poder acrescentar uma pessoa como subordinada de qualquer pessoa da organização aberta,
  incluindo a raiz virtual "Organização". O nome MUST ser obrigatório; os outros campos são opcionais.
- **FR-006**: O editor MUST poder alterar, numa pessoa, o nome, o cargo, o telefone, o email, os clientes e os campos
  livres. O email MUST seguir a regra de formato da feature 007; um email inválido MUST impedir guardar, com uma
  mensagem junto ao campo.
- **FR-007**: O editor MUST poder alterar a categoria da organização aberta.
- **FR-008**: O editor MUST poder remover qualquer pessoa, exceto a do topo da organização.
- **FR-009**: O editor MUST poder mudar a chefia de qualquer pessoa, exceto a do topo. A pessoa leva consigo toda a
  sua equipa. As opções de nova chefia MUST excluir a própria pessoa, a sua equipa e a chefia atual.
- **FR-010**: Uma pessoa acrescentada ou movida MUST ficar no fim da lista de subordinados da nova chefia.
- **FR-011**: Cada alteração MUST ser guardada ou cancelada explicitamente. Uma alteração cancelada MUST não deixar
  rasto.
- **FR-012**: As alterações MUST ficar guardadas neste browser, como as organizações (feature 004), e MUST continuar
  lá depois de recarregar a página.
- **FR-013**: As edições só MUST afetar a organização aberta. As outras organizações carregadas MUST não mudar.
- **FR-014**: As edições de uma organização MUST ser guardadas à parte do ficheiro de origem, e MUST ser aplicadas
  por cima dele. Ao voltar a carregar o ficheiro de origem (mesmo nome de organização), as edições MUST continuar
  aplicadas. As pessoas são reconhecidas pelo seu identificador interno. Para cada tipo de edição:
  - **Dados de uma pessoa** (nome, cargo, contactos, clientes, campos livres): se a pessoa continua no ficheiro, os
    valores editados MUST prevalecer sobre os do ficheiro, campo a campo. Os campos que o editor não mudou MUST
    mostrar o valor do ficheiro novo.
  - **Pessoa acrescentada**: MUST continuar por baixo da sua chefia. Se a chefia já não existir no ficheiro, a pessoa
    MUST ficar por baixo da pessoa do topo, e o editor vê um aviso.
  - **Pessoa removida**: se ainda estiver no ficheiro, MUST continuar removida, com a mesma escolha que foi feita
    (reatribuir a equipa à chefia dela, ou remover em cascata), aplicada à equipa que ela tem no ficheiro novo.
  - **Mudança de chefia**: MUST continuar aplicada se a pessoa e a nova chefia existirem no ficheiro e se não criar um
    ciclo. Senão, a pessoa fica onde o ficheiro a põe, e o editor vê um aviso.
  - **Categoria da organização**: o valor editado MUST prevalecer sobre o do ficheiro.
  - As edições que já não se podem aplicar MUST ser assinaladas num aviso que diz qual é a pessoa e o que não foi
    aplicado. Uma edição que não se aplicou não se perde: volta a ser tentada no próximo carregamento.
  - Aplicar as edições a um ficheiro que já as contém (por exemplo, um ficheiro descarregado com o FR-015) MUST NOT
    mudar nada nem duplicar pessoas.
- **FR-015**: O editor MUST poder descarregar a organização aberta, já com as edições aplicadas, como ficheiro JSON
  no formato aninhado (o mesmo que a aplicação lê), com o nome da organização como nome do ficheiro. Carregar esse
  ficheiro numa aplicação sem dados MUST mostrar a organização igual: hierarquia, dados das pessoas e categoria.
- **FR-016**: O editor MUST poder descartar todas as edições da organização aberta, depois de uma confirmação, e voltar
  a ver o ficheiro de origem tal como foi carregado.

### Key Entities *(include if feature involves data)*

- **Organização**: a hierarquia aberta, com nome e categoria (features 004 e 007). É ela que se edita.
- **Pessoa (nó)**: nome (obrigatório), cargo, telefone, email, clientes, campos livres e a sua chefia. Cada pessoa tem
  um identificador interno, único na organização, que o editor não vê nem altera. As pessoas novas recebem um
  automaticamente.
- **Chefia**: a ligação entre uma pessoa e a sua chefia direta. Cada pessoa tem no máximo uma; a pessoa do topo não
  tem nenhuma.
- **Edições da organização**: as alterações que o editor fez a uma organização, guardadas à parte do ficheiro de
  origem: dados alterados por pessoa, pessoas acrescentadas, pessoas removidas (com a escolha feita), mudanças de
  chefia e a categoria. O que o editor vê é o ficheiro de origem com as edições aplicadas por cima.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O editor acrescenta uma pessoa com nome e cargo em menos de 30 segundos, sem sair da aplicação.
- **SC-002**: Depois de guardar, as alterações aparecem na árvore e no diagrama em menos de 1 segundo, numa
  organização com 200 pessoas.
- **SC-003**: 100% das tentativas de criar um ciclo são impedidas.
- **SC-004**: Nenhuma remoção de uma pessoa com subordinados acontece sem o editor ter escolhido o que fazer à equipa.
- **SC-005**: 100% das alterações guardadas continuam lá depois de recarregar a página.
- **SC-006**: Corrigir um dado deixa de exigir editar o ficheiro à mão: 100% dos campos mostrados no painel de detalhe
  podem ser alterados na aplicação.
- **SC-007**: Ao voltar a carregar um ficheiro de origem em que as pessoas editadas continuam a existir, 100% das
  edições continuam aplicadas.
- **SC-008**: Uma organização descarregada e carregada noutro browser é igual à original, em 100% das pessoas e dos
  campos.

## Assumptions

- "Editor" é qualquer pessoa que usa a aplicação neste browser. A aplicação não tem contas (constituição, princípio
  II).
- Reatribuir os subordinados quer dizer passá-los para a chefia direta da pessoa removida. Escolher outra chefia para
  eles faz-se depois, com "mudar de chefia" (US4).
- A ordem dos subordinados não se edita: as pessoas acrescentadas ou movidas vão para o fim.
- Não há "desfazer". A proteção contra erros é a confirmação nas remoções e o "cancelar" nas edições.
- Os controlos de edição ficam no painel de detalhe e no cabeçalho. O diagrama continua só de leitura
  (constituição, princípio IV): não se arrastam nós nem se edita a partir dele.
- A constituição hoje diz "Fora de âmbito na v1: edição". Esta feature precisa de uma emenda à constituição, que o
  plan vai indicar.
- Esta feature substitui a feature 005 (adiada): cobre a edição de contactos, clientes e campos livres, mantém as
  edições ao recarregar o ficheiro (FR-014) e permite descarregar (FR-015), como a 005 previa, e acrescenta a
  edição da estrutura.
- As edições são guardadas por organização, pelo nome da organização. Se um ficheiro for carregado com outro nome,
  é outra organização, sem edições.
- Só se edita a organização aberta. Criar uma organização nova do zero, sem ficheiro, fica fora de âmbito.
- O tipo de campo e a validação seguem as features 002 e 007: o telefone é texto livre e o email tem de ter um
  formato válido.
