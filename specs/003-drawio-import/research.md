# Research — 003-drawio-import

## R1. Deteção do formato

- **Decision**: um documento é do draw.io quando é um objeto com `pages` como lista. Caso contrário, é tratado
  como o formato aninhado. Um só `JSON.parse`, depois o encaminhamento para o conversor certo.
- **Rationale**: o formato aninhado nunca tem `pages`, por isso não há ambiguidade. O utilizador também não tem
  de escolher o formato.
- **Alternatives**: escolher o formato num seletor da UI (mais um passo para o utilizador, sem ganho) e detetar
  pela extensão do ficheiro (não serve para o texto colado).

## R2. Conversão e validação

- **Decision**: `fromDrawio` constrói `OrgNode` com `children` e devolve `{root, warnings}`. A seguir corre a
  mesma `validateOrg` da feature 001 (ids únicos, tipos), que também protege a raiz virtual.
- **Ordem**:
  1. avisos de setas ignoradas;
  2. erro se alguém tem 2 chefes distintos;
  3. erro se há ciclos (subida pelo chefe com um `Set` por cadeia);
  4. raízes: uma é a raiz, várias ficam debaixo de "Organização".
- **Filhos**: ficam pela ordem das caixas no ficheiro, para o resultado ser estável.
- **Alternatives**: uma árvore com várias raízes nas vistas (mexe na 001, 002, breadcrumb e store) e erro com
  várias raízes (bloqueia ficheiros desenhados à mão, contra o default escolhido).

## R3. Label → nome, cargo e clientes

- **Decision**: `label.split('\n')`, aparar cada linha e descartar as vazias. A linha `^clientes\s*:` (sem
  distinguir maiúsculas de minúsculas) dá os clientes, a primeira das restantes é o nome e as outras são o cargo,
  juntas com espaço. O `html` é ignorado.
- **Rationale**: o `label` já vem sem formatação (o draw.io gera-o a partir do HTML). Fazer parse do `html`
  traria problemas de entidades e estilos.

## R4. Ciclos

- **Decision**: para cada pessoa, sobe-se pelo mapa de chefes. Se uma pessoa se repetir na mesma subida, há um
  ciclo, e a mensagem lista os nomes do ciclo. É O(n·profundidade), suficiente para ~2000 pessoas.
- **Nota**: num ciclo puro (sem raiz), as pessoas não aparecem na árvore, e por isso tem de ser erro, não aviso.

## R5. Campos `Chave: valor` no label (FR-011/012, acrescentado a 2026-12-04)

- **Decision**: uma linha `^([^:]{1,30}?)\s*:\s*(.*)$` é um campo:
  - `Clientes` dá os clientes;
  - as outras chaves vão para `info`, a mesma chave junta os valores com ", " e um valor vazio é ignorado;
  - um valor que comece por `//` (um URL como `https://…`) não conta como campo e fica no cargo.

  No painel, `infoHref` transforma um email em `mailto:` e um telefone em `tel:`, qualquer que seja a origem.

- **Limite**: um cargo com ":" (ex.: "Head: Operations") é lido como campo. Se acontecer, basta tirar os ":" no
  draw.io.
- **Relação com a 005** (adiada): a 005 prevê `contacts` estruturados. Os campos que vêm do draw.io continuam em
  `info`; mapeá-los para `contacts` fica para quando a 005 for implementada.
