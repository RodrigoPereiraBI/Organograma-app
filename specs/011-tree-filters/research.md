# Research: Filtros na árvore e entre organizações

## R1. Árvore filtrada: `prune`, não `filterTree`

- **Decision**: com filtros ativos, `filtered = prune([root], pred)`: um nó fica se `pred(n)` ou se algum
  descendente fica; os filhos que não ficam saem. Sem filtros, `filtered` continua igual (pesquisa com
  `filterTree`, que mostra também as equipas de quem corresponde).
- **pred**: `n` não é a raiz virtual do draw.io (`__org__`), o cargo contém `filters.role` (se houver) e, se houver
  pesquisa, `matches(n, query)`. A empresa aberta tem de passar `companyPasses`; se não passa, `filtered = []`.
- **Rationale**: o FR-004 pede só antecessores; "todos os diretores" não deve mostrar as equipas. Com pesquisa e
  filtros juntos, só conta quem corresponde a ambos (FR-010), por isso a pesquisa também passa a podar.
- **Alternatives**: acrescentar um parâmetro a `filterTree` — mistura duas regras numa função; rejeitado.

## R2. Um só conjunto filtrado para lista, "Noutras empresas" e exportação

- **Decision**: `filterPeople(companies, filters, query)` percorre todas as empresas que passam `companyPasses`,
  com as edições aplicadas, e devolve `PersonRow[]` das pessoas que passam `pred`. No store: `people = computed(...)`.
  A vista "Lista" mostra-o todo; a árvore usa `people` sem a empresa aberta, se houver pesquisa, para a secção
  "Noutras empresas" (os primeiros 50, com a nota "Há mais" da feature 010). `otherMatches` deixa de ser usado e sai.
- **Rationale**: sem filtros, `people` com pesquisa é exatamente o que `otherMatches` dava; com filtros, a secção
  passa a respeitá-los sem código extra. Um só resultado é o que o FR-008 pede para a exportação.
- **Sem pesquisa nem filtros**: `people` tem todas as pessoas (US2 cenário 7). Custo: ~3000 nós, irrelevante.
- **Alternatives**: manter `otherMatches` e filtrar o seu resultado — o limite de 51 é aplicado antes, perderia
  resultados; rejeitado.

## R3. A Categoria sai do menu e deixa de trocar de empresa (FR-011)

- **Decision**: `categoryFilter`, `setCategoryFilter` e `filterGroups` saem. O menu de empresas mostra
  `visibleGroups`: em cada grupo, só as empresas que passam o critério Categoria, mais a empresa aberta (edge case:
  não desaparece do seletor); grupos vazios saem. Escolher uma categoria nunca troca de empresa.
- **`openResult`** (010) deixa de limpar o filtro de categoria: a empresa aberta está sempre no menu, e com
  filtros ativos as linhas e os resultados já vêm só de empresas que passam. O teste de 010 "category filter
  reset" é substituído por um que confirma que os filtros se mantêm.
- **"Sem categoria"**: no array `categories` é a string vazia `''`; `categoryKey` nunca devolve `''`.
- **Alternatives**: manter dois controlos — rejeitado pelo utilizador (Q2: A).

## R4. Valores que deixam de existir: `pruneFilters` num `computed`

- **Decision**: `filters` guarda o que o utilizador escolheu; `activeFilters = computed(() => pruneFilters(filters(),
companies()))` tira os nomes de empresas que já não existem e as categorias que nenhuma empresa tem. Tudo lê
  `activeFilters`, incluindo as listas de escolha. Se um critério fica vazio, deixa de restringir.
- **Rationale**: sem efeitos a escrever signals; remover uma empresa ou editar uma categoria nunca deixa um filtro
  invisível a esconder tudo.
- **`load`** limpa os filtros, como já limpa a pesquisa: quem carrega um ficheiro quer vê-lo, não esbatido por um
  filtro de outra empresa. Trocar de empresa mantém-nos (FR-012).

## R5. Controlos: listas de escolha nativas (`<details>` com caixas de verificação)

- **Decision**: Organização e Categoria são um `<details>` cujo `<summary>` mostra o critério ("Organização", o
  valor escolhido ou "Organização: 2") e abre uma lista de `<input type="checkbox">` com rótulo. Um só
  `<ng-template>` em `app.html` serve os dois. Cargo é um `<input type="search">`. "Limpar filtros" é um botão
  desativado sem critérios ativos (FR-009).
- **Rationale**: elementos nativos, com teclado e leitores de ecrã, e sem custo no bundle.
- **Alternatives**: `<mat-select multiple>` — foi a primeira escolha, mas traz o overlay do CDK e pôs o bundle
  inicial em 587 kB, acima do orçamento de 500 kB (ficou em 400 kB com a versão nativa); `<select multiple>`
  nativo — é sempre uma caixa de lista alta, não cabe na barra. Ambos rejeitados.
- **Ceiling**: o `<details>` não fecha ao clicar fora; fecha-se com outro clique no resumo. Se incomodar,
  acrescentar um listener de clique no documento.

## R6. Vista "Lista": tabela simples, diagrama destruído enquanto está aberta

- **Decision**: `@if (store.view() === 'list') <app-people-list /> @else <app-org-graph />`. Voltar ao diagrama
  recria-o; a reconstrução já centra a pessoa selecionada (010 R1). A tabela é HTML simples, sem virtualização.
- **Escolher uma linha**: `openResult(company, id)`; só se a troca aconteceu (pode ser cancelada por uma edição
  por guardar) é que `view` passa a `'graph'`.
- **Rationale**: esconder o diagrama com `hidden` deixa o Cytoscape com tamanho 0 e obriga a recalcular; recriar
  é mais simples e já está coberto.
- **Ceiling**: ~3000 linhas desenham bem; acima de ~10 000, usar `cdk-virtual-scroll-viewport`.
