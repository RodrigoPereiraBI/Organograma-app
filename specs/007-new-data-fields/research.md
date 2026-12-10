# Research: Novos campos de dados (categoria, telefone, email)

Não há `NEEDS CLARIFICATION` no Technical Context. As decisões abaixo são de desenho.

## R1. Onde fica a categoria no ficheiro

- **Decision**: campo opcional `category` (texto) no objeto de topo do JSON, que é a raiz da árvore. Só o
  `category` da raiz conta. Nos outros nós valida-se o tipo, como os outros campos, mas o valor é ignorado.
- **Rationale**: o ficheiro é hoje um único `OrgNode`, sem invólucro. Pôr o campo no objeto de topo não
  muda a deteção de formato (nested vs draw.io, `isDrawio`) e os ficheiros antigos continuam iguais. Para o
  utilizador, "o campo no topo do ficheiro" lê-se como "a categoria do ficheiro".
- **Alternatives considered**: um invólucro `{ "category": …, "root": {…} }` é mais correto em termos de
  modelo, mas cria um terceiro formato a detetar e obriga a migrar a leitura do `localStorage`. Um ficheiro
  à parte com o mapa empresa → categoria obriga a carregar dois ficheiros.

## R2. A categoria não é copiada para `Company`

- **Decision**: a categoria lê-se sempre de `company.root.category`, com uma função pura
  (`categoryOf(c)`: trim; vazio → `null`). `Company` e o formato guardado no `localStorage` não mudam.
- **Rationale**: o princípio III exige uma fonte única, e o `root` já é guardado inteiro. Não há migração,
  e as empresas guardadas antes desta feature abrem sem categoria (FR-007).
- **Futuro (edição na aplicação, clarificação 2026-12-10)**: a feature 005 guarda as edições como deltas
  por pessoa, aplicados por cima do ficheiro. A categoria pode entrar da mesma forma, como delta da
  empresa, sem mudar o formato do ficheiro definido aqui.

## R3. Email inválido: aviso em vez de erro

- **Decision**: um `email` que não seja texto continua a ser um erro de estrutura, que recusa o ficheiro
  (como `info`). Um texto com formato inválido não recusa o ficheiro. `parseInput` junta um aviso por
  pessoa (`emailWarnings(root)`) aos avisos que já existem, e o painel só mostra emails válidos
  (`isEmail`). A árvore não é alterada.
- **Rationale**: cumpre o FR-003 sem mexer nos dados, que continuam a ser a fonte (III). Reutiliza a lista
  de avisos e a UI que o draw.io já tem. Ao arrancar com dados guardados não se repete o aviso, porque já
  foi dado no carregamento, e o painel continua a esconder o email.
- **Alternatives considered**: apagar o email inválido da árvore altera a fonte e perde o valor para uma
  futura correção na aplicação. Recusar o ficheiro inteiro foi rejeitado na spec (Assumptions).
- **Regra do formato**: a regex que já existe em `infoHref` (`^[^\s@]+@[^\s@]+\.[^\s@]+$`) passa para
  `isEmail` e `infoHref` passa a usá-la. Fica uma regra só.

## R4. Telefone

- **Decision**: o telefone é texto livre e só tem de ser texto. Mostra-se como está escrito (trim). A
  ligação `tel:` usa `infoHref`, que já pede pelo menos 6 dígitos e tira tudo menos os dígitos e o "+".
- **Rationale**: é o comportamento que os campos livres já têm (spec 003 FR-012). Não há código novo.

## R5. Agrupar e filtrar no menu

- **Decision**: o seletor continua a ser o `<select>` nativo. Quando alguma empresa tem categoria, as opções
  vão para `<optgroup label="Categoria">`, por ordem alfabética (`localeCompare` em `pt`), com "Sem
  categoria" no fim. Ao lado aparece um segundo `<select>` "Categoria" ("Todas" + as categorias), que só
  existe nesse caso. A chave de agrupamento é `trim().toLowerCase()`, e o rótulo é a primeira forma
  encontrada.
- **Filtro**: o valor do filtro é um signal no `OrgStore`. Se a categoria escolhida já não existir (por
  exemplo, porque a empresa foi removida), conta como "Todas". Ao escolher uma categoria que não inclui a
  empresa vista, o store muda para a primeira empresa dessa categoria. Assim, o seletor nunca mostra uma
  empresa que não está na lista.
- **Rationale**: o `<optgroup>` é a forma nativa de agrupar, sem dependências e acessível por teclado. A
  lógica (grupos e filtro) fica em funções puras e testáveis.
- **Alternatives considered**: um `mat-select` com grupos e pesquisa traz mais peso e só faria sentido com
  dezenas de empresas, que é o que a feature 006 (posta de lado) previa.
