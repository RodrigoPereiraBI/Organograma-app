# Research — 001-org-tree-search

Não ficou nada por clarificar na Technical Context. Esta página regista as decisões técnicas e porquê.

## R1. Tree: `mat-tree` com `childrenAccessor` e `expansionKey`

- **Decision**: usar `<mat-tree [dataSource] [childrenAccessor] [expansionKey]="n => n.id">` com `mat-tree-node` e
  `matTreeNodePadding`/`matTreeNodeToggle`. O componente controla a expansão com `MatTree.expand`, `collapseAll` e `expandAll`.
- **Rationale**: é a API não-deprecated do CDK 21 (confirmada em `node_modules/@angular/cdk/types/tree.d.ts`). O
  `expansionKey` guarda a expansão por `id`. A árvore filtrada é feita de objetos novos (`{...n, children}`), por isso
  a expansão por referência perdia-se a cada pesquisa.
- **Alternatives**: `FlatTreeControl`/`MatTreeFlattener` são deprecated e a constituição proíbe-os. Também se considerou
  uma lista recursiva à mão com `@for`, mas perde-se a acessibilidade (`role=tree`, teclas) que o `mat-tree` dá de graça.
- **Risco**: `expandAll()` logo a seguir a trocar o `dataSource` pode correr antes de a tree conhecer os nós novos. Para
  evitar isso, a expansão corre em `afterNextRender` a seguir à mudança. Valida-se no quickstart, cenário Q3.

## R2. Estado: um service com signals

- **Decision**: `OrgStore` (`providedIn: 'root'`) com os signals `root`, `selectedId`, `query` e `error`. `index` e
  `filtered` são `computed`.
- **Rationale**: é o que a constituição pede (princípios I e III). A seleção é um único `selectedId`, que a feature 002
  também vai usar.
- **Alternatives**: NgRx (proibido) e estado nos componentes (duplicava dados).

## R3. Validação sem bibliotecas

- **Decision**: `parseOrg(text): OrgNode` faz `JSON.parse` e percorre a árvore uma vez. Verifica os tipos e a unicidade
  dos `id` com um `Set`. Se falhar, lança `Error` com uma mensagem em PT que inclui o `id` do nó (ou o caminho de
  índices, quando não há `id`). O store só substitui `root` se não houver exceção.
- **Rationale**: o schema tem 5 campos, e uma biblioteca de validação (zod, ajv) seria uma dependência sem
  justificação (princípio V).
- **Alternatives**: zod e ajv, rejeitados por serem uma dependência nova para ~40 linhas.

## R4. Pesquisa e destaque

- **Decision**: `filterTree` segue a referência do handoff §4.3. `matchInfo(node, q)` devolve
  `{ name, role, clients[] }` para a linha saber o que destacar e mostrar "cliente: X". O destaque usa
  `highlight(text, q): {text, hit}[]`, renderizado com `@for` e `<mark>`.
- **Rationale**: renderizar segmentos em vez de `[innerHTML]` evita injeção de HTML a partir do JSON do utilizador
  (fronteira de confiança). O custo é O(n) por pesquisa, desprezável para ~2000 nós.
- **Debounce 250 ms**: com `setTimeout`/`clearTimeout` no handler do input, que escreve em `store.query`. Não vale a pena
  usar RxJS só para isto.

## R5. Carregar ficheiro, colar e exemplo

- **Decision**: o ficheiro lê-se com `await file.text()` (API nativa), o texto colado vem de uma textarea com o botão
  "Carregar", e o exemplo com `fetch('examples/sample-org.json')`. Os três caminhos passam por `store.load(text)`.
- **Rationale**: um só ponto de validação. Não são precisos `FileReader` nem `HttpClient`.

## R6. Ícones e tema

- **Decision**: o tema é o prebuilt `azure-blue.css` do Material, em `angular.json` → `styles`. Os ícones são
  `mat-icon` com a fonte Material Symbols (um `<link>` no `index.html`, que é o setup do `ng add @angular/material`).
- **Rationale**: é o setup standard e não precisa de SCSS. A fonte é um recurso estático: não traz backend nem dados
  (princípio II). Os ajustes visuais ao estilo do p360-app ficam para a feature 002.
- **Alternatives**: theming M3 em SCSS (mais trabalho, sem ganho na v1) e SVGs inline (mais ficheiros).

## R7. Testes

- **Decision**: um `org.spec.ts` (Vitest) com `parseOrg`, `buildIndex`/`path`, `filterTree` e `matchInfo`, incluindo o
  caso exigido no handoff §4.3: cliente numa folha profunda, nó encontrado com filhos, ramo cortado. Os componentes
  testam-se só com o smoke test do `App`.
- **Nota de ambiente**: no Windows, os testes correm a partir de `C:\` (maiúsculo). Ver o README.

## Desvios na implementação (2026-12-04)

- **R6**: a fonte de ícones usada é a clássica **Material Icons**, não a Material Symbols. É o `fontSet` por defeito do
  `mat-icon` e dispensa configuração. No build de produção, `optimization.fonts: false` em `angular.json`: as fontes do
  Google carregam no browser por `<link>`, e o build deixa de precisar de acesso à internet.
- **T019**: o campo de pesquisa é um `<input type="search">` nativo dentro de um `<label>`, não um `mat-form-field`.
  Fica mais compacto no header, e o browser dá o botão de limpar.
- **Expansão (R1)**: o `afterRenderEffect` de dados e pesquisa lê a seleção dentro de `untracked`. Sem isso, cada
  seleção fazia `collapseAll` e as outras expansões perdiam-se. Corrigido e verificado no browser.
- **Medição SC-002/SC-003** (625 pessoas, dev server): carregamento ~40 ms; pesquisa ~46 ms depois do debounce.
