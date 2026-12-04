# Orgchart — contexto de implementação

> Documento de handoff para o Claude Code. Contém todas as decisões tomadas antes do início do projeto.
> Lê-o todo antes de mexer no código. Onde algo não estiver definido, escolhe a opção mais simples e assinala-a.

## 1. Objetivo

Aplicação **frontend-only** para carregar um ficheiro JSON com a estrutura hierárquica de uma empresa (CEO → CTO → subordinados…) e permitir:

1. **Navegar a estrutura em lista**: uma tree com expandir e colapsar, como um explorador de ficheiros.
2. **Pesquisar** pessoas e **clientes** em toda a estrutura, vendo sempre o contexto: quem é o responsável pelo cliente e qual é a cadeia hierárquica até ao topo.
3. **Breadcrumb** com o caminho da raiz até ao nó selecionado. Cada item é clicável e leva a esse nível.
4. **Vista em grafo (complemento visual)**: a árvore inteira em Cytoscape com zoom e pan, **apenas para visualizar e clicar**. Não se arrastam nós nem se edita a estrutura no grafo.

A hierarquia é "orgânica": a profundidade é variável, não há níveis fixos e qualquer pessoa pode ter subordinados.

## 2. Decisões tomadas

| Tema | Decisão | Porquê |
|---|---|---|
| Projeto | Repositório novo, não um fork do `pmining_playground` | Esse projeto é um editor de grafos (posições x/y no JSON, NgRx, edgehandles, painel de estilos). Aqui seria tudo peso morto. |
| Stack | Angular 21 (standalone, signals, zoneless), Angular Material e CDK 21, Cytoscape 3.x, Vitest | É a mesma stack da equipa (p360-app). |
| Estado | **Um service com signals**, sem NgRx | O estado resume-se ao JSON carregado, ao nó selecionado e à pesquisa. |
| Clientes | São um **atributo** da pessoa (`clients: string[]`), não nós do grafo | A pesquisa fica trivial e o grafo não se enche de folhas. |
| Formato do JSON | **Aninhado com `children`** | É o mais fácil de escrever à mão. Também se aceita o export JSON do draw.io (caixas e setas), convertido para este formato (feature 003). |
| Posições no grafo | **Calculadas pelo layout**, nunca guardadas no JSON | O grafo é só de leitura. |
| Persistência | Só local: as empresas carregadas ficam no `localStorage` do browser (feature 004). Sem backend. | Várias empresas ao mesmo tempo, uma por ficheiro, escolhidas num seletor. |

## 3. Modelo de dados

```ts
export interface OrgNode {
  id: string;            // único em toda a árvore
  name: string;
  role: string;          // "CEO", "CTO", "Account Manager"…
  clients?: string[];    // clientes de que esta pessoa é responsável
  children?: OrgNode[];
}
```

Índices construídos uma vez ao carregar o JSON:

- `byId: Map<string, OrgNode>`
- `parentOf: Map<string, string>` (id → id do chefe)
- `path(id): OrgNode[]`: sobe pelo `parentOf` até à raiz. **Este caminho é o breadcrumb.**

### Validação ao carregar (fronteira de confiança: o input do utilizador)

- JSON válido e uma única raiz.
- `id` presente, string e **único**.
- `name` e `role` são strings; `clients`, se existir, é um array de strings; `children`, se existir, é um array.
- Se falhar, mostra a mensagem de erro e **não substitui** a árvore que já estava carregada.

### JSON de exemplo (colocar em `public/examples/sample-org.json`)

```json
{
  "id": "ceo", "name": "Ana Silva", "role": "CEO",
  "children": [
    { "id": "cto", "name": "Rui Costa", "role": "CTO",
      "children": [
        { "id": "eng1", "name": "Marta Reis", "role": "Engineering Manager",
          "children": [
            { "id": "dev1", "name": "João Lopes", "role": "Developer" },
            { "id": "dev2", "name": "Inês Faria", "role": "Developer" }
          ] }
      ] },
    { "id": "cco", "name": "Pedro Neves", "role": "CCO",
      "children": [
        { "id": "am1", "name": "Sofia Matos", "role": "Account Manager", "clients": ["ACME", "Globex"] },
        { "id": "am2", "name": "Tiago Pires", "role": "Account Manager", "clients": ["Initech"],
          "children": [
            { "id": "am3", "name": "Carla Sousa", "role": "Junior AM", "clients": ["Umbrella"] }
          ] }
      ] }
  ]
}
```

## 4. Funcionalidades

### 4.1 Carregar JSON
- Input de ficheiro (`<input type="file" accept=".json">`), textarea para colar e um botão "Carregar exemplo".
- Usa a validação descrita na secção 3.

### 4.2 Vista em lista (tree)
- `mat-tree` com **`childrenAccessor`**. Não usar `FlatTreeControl` nem `MatTreeFlattener`, que estão deprecated.
- Cada linha mostra o ícone, o nome, o cargo e um badge com o número de clientes (quando houver).
- Um clique seleciona o nó e abre o painel de detalhe (nome, cargo, lista de clientes, chefe direto, número de subordinados).
- Virtual scroll **só** se a organização tiver mais de ~2000 pessoas. Fica fora de âmbito na v1.

### 4.3 Pesquisa (o ponto central)
Padrão retirado do `filterNodesRecursive` do p360-app (`p360_is/ready/apps/p360-app/src/app/tree/tree.ts`), simplificado:

- Procura, sem distinguir maiúsculas de minúsculas, em `name`, `role` e em cada `clients[]`.
- Fica com **os nós encontrados e todos os seus antecessores**. Ramos sem resultados são cortados.
- Um nó encontrado **mantém a sub-árvore inteira**.
- Com pesquisa ativa, a árvore filtrada abre-se toda, para se verem os resultados.
- A pesquisa espera 250 ms depois da última tecla.
- Destaca o texto encontrado. Quando o resultado veio de um cliente, mostra qual foi (ex.: "cliente: ACME").

```ts
// referência — adaptar
function filterTree(nodes: OrgNode[], q: string, ancestorMatched = false): OrgNode[] {
  return nodes.flatMap((n) => {
    const self = matches(n, q); // name | role | clients
    const matched = ancestorMatched || self;
    const children = n.children ? filterTree(n.children, q, matched) : [];
    if (!matched && children.length === 0) return [];
    return [{ ...n, children }];
  });
}
```

Deixar **um** teste Vitest que cubra: um cliente numa folha profunda mantém a cadeia até ao CEO; um nó encontrado mantém os filhos; ramos sem resultados desaparecem.

### 4.4 Breadcrumb
- Calculado com `path(selectedId)`, de profundidade variável. Não copiar o breadcrumb do p360-app, que tem campos fixos por nível (location/cpe/access) e não serve aqui.
- Formato: `Ana Silva (CEO) › Pedro Neves (CCO) › Tiago Pires (Account Manager)`.
- Clicar num item seleciona esse nó, tanto na tree como no grafo.

### 4.5 Vista em grafo (Cytoscape, só de leitura)
- Os mesmos dados convertidos em nós e arestas (pai → filho).
- Layout `breadthfirst` com `roots: [rootId]` e `directed: true`. Se ficar feio, considerar `cytoscape-dagre` (dependência nova, decidir no plan).
- `autoungrabify: true`, `boxSelectionEnabled: false` e `autounselectify` conforme for preciso. O zoom e o pan nativos ficam ligados.
- O botão "Fit" é `cy.fit()`.
- **Sincronização com a seleção**, com um único `selectedId` no service:
  - selecionar na tree ou no breadcrumb → `cy.animate({ center: { eles: node } })`, o nó fica destacado e o caminho até à raiz também (`node.predecessors()`);
  - tocar num nó do grafo (`tap`) → seleciona-o na tree (abre os antecessores) e atualiza o breadcrumb.
- Com pesquisa ativa, os nós que não fazem parte do resultado ficam esbatidos (sem os esconder).

### 4.6 Layout da página
- Header com o carregamento de JSON e a pesquisa.
- Breadcrumb por baixo.
- ~~Tabs "Lista" / "Grafo"~~ **Decidido (2026-12-04, spec 002 FR-022):** três colunas como no p360-app: a árvore na barra lateral à esquerda, sempre visível; o grafo ao centro; e o painel de detalhe à direita.

## 5. Fora de âmbito (v1)

Backend, autenticação, edição da estrutura, arrastar nós, guardar posições, multi-utilizador, virtual scroll e exportação.

## 6. Setup do repositório

Feito: Angular 21 (`ng new --zoneless --ssr=false`), `@angular/material`/`@angular/cdk` 21, `cytoscape` 3.x, `@types/cytoscape`, `prettier`, Spec Kit
(`specify init --here --integration claude --script ps`, skills em `.claude/skills/`, numeração sequencial). Constituição em `.specify/memory/constitution.md`.

Features sugeridas, cada uma com o ciclo `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`:

- **001-org-tree-search**: carregar e validar o JSON, construir o índice, tree, pesquisa, breadcrumb e painel de detalhe (secções 4.1–4.4);
- **002-org-graph-view**: vista Cytoscape só de leitura e sincronização da seleção (secção 4.5).

## 7. Estimativa

| Bloco | Dias |
|---|---|
| Setup (Angular e Spec Kit) | 0,5 |
| Modelo, índice e carregamento/validação do JSON, com testes | 0,5 |
| Tree, pesquisa e breadcrumb | 1–1,5 |
| Cytoscape e sincronização | 1 |
| Acabamentos | 0,5–1 |
| **Total** | **3,5–5** |

## 8. Referências

- Padrão de tree, pesquisa e breadcrumb: `C:\repos\p360_is\ready\apps\p360-app\src\app\tree\tree.ts` (o `filterNodesRecursive`), `src\app\shared\tree-breadcrumb\`. **Copiar o padrão, não o componente**: as 2893 linhas existem por causa do lazy loading com 4 endpoints, de dois modos de vista e da navegação a partir da pesquisa do header, nada disto se aplica aqui.
- Padrão de carregar JSON (ficheiro, colar, validar) e setup do Cytoscape: `C:\repos\Playground\pmining_playground\src\app\process\input\process-input.component.ts`, `src\app\process\canvas\cytoscape-setup.ts`.
