# Feature Specification: Novos campos de dados (categoria, telefone, email)

**Feature Branch**: `007-new-data-fields`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description (ver Clarifications): "001: Novos campos de dados. Acrescentar ao organograma três campos de dados: "categoria" ao nível da organização, e "telefone" e "email" ao nível de cada pessoa/nó. A categoria da organização serve para agrupar e filtrar organizações (por exemplo, setor). Telefone e email devem aparecer no painel de detalhes do nó quando existirem e ficar ocultos ou vazios sem erro quando não existirem, já que os dados atuais ainda não os têm."

## Contexto

Hoje cada pessoa tem nome, cargo, clientes e campos livres ("Informação", feature 002). Não há um sítio
próprio para o telefone e o email, por isso só aparecem se alguém os escrever à mão nos campos livres.
As organizações (empresas, feature 004) têm só um nome e escolhem-se num seletor. Quando houver muitas, o
utilizador quer agrupá-las e filtrá-las por categoria (por exemplo, o setor).

Nenhum dos dados atuais tem estes campos. Por isso os três campos são opcionais e a aplicação tem de
funcionar sem eles, como funciona hoje.

## Clarifications

### Session 2026-12-10

- Q: De onde vem a categoria da organização? → A: vem no ficheiro da organização (opção A), por agora. Mais
  tarde, o utilizador quer editar os três campos (categoria, telefone e email) na aplicação. Isso fica para uma
  feature seguinte, ligada à feature 005, que está adiada. Esta feature não deve impedir essa edição.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver o telefone e o email de uma pessoa (Priority: P1)

O utilizador seleciona uma pessoa, na árvore ou no diagrama. Se ela tiver telefone e/ou email, o painel de
detalhe mostra-os, e com um clique o utilizador liga ou escreve-lhe. Se a pessoa não tiver estes dados, o
painel mostra-se como hoje, sem erros e sem linhas vazias ou partidas.

**Why this priority**: o objetivo do pedido é poder contactar a pessoa a partir do organograma.

**Independent Test**: carregar uma organização em que uma pessoa tem telefone e email e outra não tem nenhum.
Selecionar a primeira: aparecem os dois e são clicáveis. Selecionar a segunda: o painel não mostra erros
nem campos partidos.

**Acceptance Scenarios**:

1. **Given** uma pessoa com email e telefone, **When** o utilizador a seleciona, **Then** o painel de detalhe
   mostra os dois.
2. **Given** uma pessoa com email, **When** o utilizador clica no email, **Then** abre-se a aplicação de email
   com o endereço preenchido.
3. **Given** uma pessoa com telefone, **When** o utilizador clica no telefone, **Then** abre-se a aplicação de
   chamadas com o número preenchido.
4. **Given** uma pessoa só com um dos dois, **When** o utilizador a seleciona, **Then** só esse aparece.
5. **Given** uma pessoa sem email nem telefone, **When** o utilizador a seleciona, **Then** o painel não mostra
   erros, nem rótulos sem valor, nem campos partidos.
6. **Given** um ficheiro antigo, sem nenhum destes campos, **When** o utilizador o carrega, **Then** carrega
   como hoje.

---

### User Story 2 - Agrupar e filtrar organizações por categoria (Priority: P1)

Cada organização pode ter uma categoria, como "Banca" ou "Saúde". No menu de organizações, o utilizador vê
a categoria de cada uma. As organizações aparecem agrupadas por categoria e o utilizador pode filtrar a lista
por uma categoria, para encontrar depressa a organização que procura.

**Why this priority**: com várias organizações, um seletor só com nomes deixa de servir. A categoria é o que
as organiza.

**Independent Test**: ter três organizações, duas da categoria "Banca" e uma sem categoria. Abrir o menu:
as duas de "Banca" aparecem juntas, debaixo dessa categoria, e a outra aparece num grupo "Sem categoria".
Filtrar por "Banca": só ficam as duas.

**Acceptance Scenarios**:

1. **Given** uma organização com categoria, **When** o utilizador abre o menu de organizações, **Then** vê a
   organização debaixo da sua categoria.
2. **Given** organizações de categorias diferentes, **When** o utilizador escolhe uma categoria no filtro,
   **Then** o menu mostra só as organizações dessa categoria.
3. **Given** um filtro de categoria ativo, **When** o utilizador o limpa, **Then** voltam a aparecer todas as
   organizações.
4. **Given** uma organização sem categoria, **When** o utilizador abre o menu, **Then** ela aparece num grupo
   "Sem categoria" e continua a poder ser escolhida.
5. **Given** que nenhuma organização tem categoria, **When** o utilizador abre o menu, **Then** o menu
   funciona como hoje e o filtro não aparece.

---

### Edge Cases

- Um email com formato inválido (ex.: "ana@", "ana empresa.pt"): a organização carrega na mesma, esse email
  não é mostrado e o utilizador recebe um aviso que diz em que pessoa está o problema (ver Assumptions).
- Email ou telefone vazios, ou só com espaços: contam como inexistentes.
- Telefone com espaços, parênteses, hífenes ou indicativo (ex.: "+351 912 345 678"): mostra-se como está
  escrito, e a ligação usa só os dígitos e o "+".
- A mesma categoria escrita de formas diferentes ("Banca", "banca ", "BANCA"): conta como uma só. O menu
  mostra a forma que aparecer primeiro.
- A categoria é texto livre e pode ser longa: o menu corta-a de forma legível e não deixa que estrague o
  layout.
- Uma pessoa tem telefone ou email nos campos dedicados e também nos campos livres ("Informação"): aparecem
  os dois, sem fundir nem esconder nenhum.
- Organizações guardadas no browser antes desta feature: abrem sem categoria e sem erros.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada organização MUST poder ter um campo opcional "categoria". Uma organização sem categoria
  MUST continuar a funcionar como hoje.
- **FR-002**: Cada pessoa (nó) MUST poder ter os campos opcionais "telefone" e "email".
- **FR-003**: Um email preenchido MUST ter um formato válido (algo@domínio.ext). Um email inválido MUST NOT
  impedir o carregamento da organização. Esse email MUST NOT ser mostrado, e o utilizador MUST ser avisado de
  qual pessoa tem o email inválido.
- **FR-004**: A categoria MUST ser texto livre, sem uma lista fixa de valores. As categorias que existem são as
  que as organizações carregadas têm. Duas categorias que só diferem em maiúsculas ou espaços nas pontas MUST
  contar como a mesma.
- **FR-005**: Quando a pessoa selecionada tem telefone e/ou email, o painel de detalhe MUST mostrá-los. O email
  MUST abrir a aplicação de email e o telefone MUST abrir a aplicação de chamadas.
- **FR-006**: Quando a pessoa selecionada não tem telefone e/ou email, o painel MUST NOT mostrar esse campo:
  nem rótulo vazio, nem marcador de "sem valor", nem erro.
- **FR-007**: Os ficheiros e as organizações guardadas que não têm estes campos MUST continuar a carregar sem
  erros e sem avisos.
- **FR-008**: O menu de organizações MUST mostrar as organizações agrupadas por categoria, por ordem alfabética
  de categoria. As organizações sem categoria MUST ficar num grupo "Sem categoria", no fim.
- **FR-009**: O menu de organizações MUST permitir filtrar por uma categoria e limpar o filtro. O filtro só MUST
  aparecer quando pelo menos uma organização tem categoria.
- **FR-010**: A categoria, o telefone e o email MUST ficar guardados no browser com o resto da organização e MUST
  continuar lá depois de recarregar a página.
- **FR-011**: A categoria de uma organização MUST vir no ficheiro da organização, como o telefone e o email.
  Nesta feature, a categoria não se edita na aplicação: para a mudar, o utilizador volta a carregar o ficheiro.

### Key Entities *(include if feature involves data)*

- **Organização (empresa)**: uma hierarquia com nome (feature 004). Ganha uma categoria opcional, em texto
  livre, que serve para a agrupar e filtrar no menu.
- **Pessoa (nó)**: nome, cargo, clientes, subordinados e campos livres. Ganha um telefone opcional e um email
  opcional, com formato válido.
- **Categoria**: não é guardada à parte. É o conjunto dos valores distintos de categoria das organizações
  carregadas, e é daí que sai a lista do filtro.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Numa pessoa com contactos, o utilizador começa uma chamada ou um email em 2 cliques ou menos depois
  de a selecionar.
- **SC-002**: 100% dos ficheiros e das organizações guardadas que existem hoje carregam sem erros nem avisos
  novos.
- **SC-003**: Em 100% das pessoas sem telefone nem email, o painel de detalhe não mostra rótulos vazios nem
  mensagens de erro.
- **SC-004**: Com 20 ou mais organizações em pelo menos 4 categorias, o utilizador encontra e abre uma
  organização de uma categoria conhecida em menos de 10 segundos.
- **SC-005**: 100% dos emails com formato inválido são assinalados num aviso e nenhum aparece no painel como
  contacto.

## Assumptions

- "Organização" é a empresa da feature 004, e o "menu de organizações" é o seletor de empresas que já existe.
  A feature 006 (catálogo de empresas) foi posta de lado, por isso esta feature não depende dela.
- Email inválido: a regra da constituição (rejeitar input inválido) aplica-se à estrutura do ficheiro. Recusar a
  organização inteira por causa de um email seria demasiado. Por isso o email inválido é ignorado e gera um
  aviso, como os avisos que o import de draw.io já mostra.
- O telefone não é validado: aceita-se qualquer texto não vazio, porque os formatos variam de país para país.
  Só vira uma ligação clicável se tiver pelo menos 6 dígitos, como já acontece com os campos livres. Se tiver
  menos, aparece como texto.
- Cada pessoa tem no máximo um telefone e um email. Para mais contactos, há os campos livres ("Informação").
- O import de draw.io não muda nesta feature. As linhas "Email:" e "Tel:" do draw.io continuam a ir para os
  campos livres.
- Editar a categoria, o telefone e o email na aplicação não faz parte desta feature, mas é um objetivo para mais
  tarde (ver Clarifications). Isso é da feature 005, que está adiada. Por isso, estes campos devem ser guardados
  de forma que essa edição possa ser acrescentada depois, sem mudar o formato do ficheiro.
- A pesquisa não passa a procurar por telefone, email ou categoria.
- O cartão do nó no diagrama não muda: os contactos só aparecem no painel de detalhe.
