# Research — 004-multi-company

## R1. Forma do estado

- **Decision**: `companies = signal<Company[]>([])` e `current = signal<string | null>(null)` (nome da empresa
  vista). `root = computed(...)` devolve a raiz da empresa vista. `load()` faz upsert pelo nome e muda `current`
  para a empresa carregada.
- **Rationale**: as vistas da 001–003 só leem `store.root()`. Com `root` derivado, nenhuma delas muda, e os
  efeitos que já reagem a uma árvore nova (expandir, layout do diagrama) continuam a funcionar ao mudar de
  empresa.
- **Alternatives**: um `OrgStore` por empresa (multiplica o estado e a seleção); um id interno por empresa
  (desnecessário, porque o nome já é a chave de substituição da FR-003).

## R2. Seleção, pesquisa e mudança de empresa

- **Decision**: `selectedId` continua a ser um só. Mudar de empresa limpa a seleção e fecha o detalhe; a pesquisa
  mantém-se, para a empresa nova aparecer já filtrada. Carregar limpa a pesquisa, como hoje.
- **Pesquisa noutras empresas**: `otherMatches(companies, current, q)` percorre as outras empresas e devolve
  `{company, id, name, role}` das pessoas que coincidem (mesma regra `matchInfo` da 001), no máximo 50. A árvore
  mostra-os numa lista "Noutras empresas" por baixo dos resultados. Um clique faz `switchTo(company)` e
  `select(id)` (SC-004: um clique).
- **Alternatives**: misturar as empresas na árvore filtrada (contraria a clarificação 1A); mostrar só o número de
  resultados por empresa (obriga a 2 cliques).

## R3. Nome da empresa

- **Decision**: `companyName(fileName, root)`: o nome do ficheiro sem a última extensão, aparado; se não houver
  ficheiro (texto colado ou exemplo), `root.name`.
- **Nota**: um export do draw.io com várias raízes, colado como texto, chama-se "Organização".

## R4. Persistência

- **Decision**: chave `localStorage` `orgchart.companies.v1`, com `JSON.stringify(companies)`. Um `effect` no store
  escreve sempre que `companies` muda. No arranque, `readStored(text)` faz o parse e valida cada empresa com a
  `validateOrg` da 003. As inválidas são descartadas e listadas num aviso (FR-011). Um `QuotaExceededError` na
  escrita dá um aviso e a sessão continua (FR-012).
- **Rationale**: guarda-se a árvore já convertida, não o ficheiro original, por isso o arranque não repete a
  conversão do draw.io nem os avisos dela. O sufixo `v1` permite mudar o formato mais tarde sem ler dados velhos
  como novos.
- **Alternatives**: IndexedDB (assíncrono e mais código, sem ganho para ~300 kB); guardar o texto original (o
  arranque teria de reconverter e repetir avisos).
- **Fora de âmbito**: a empresa vista e a seleção não se guardam (spec, Assumptions).

## R5. Seletor e remoção

- **Decision**: `mat-select` no cabeçalho com os nomes das empresas pela ordem de carregamento e, ao lado, um
  `mat-icon-button` "Remover empresa" para a empresa vista. Remover a empresa vista passa para a seguinte (ou a
  anterior, se era a última); sem empresas, volta o estado vazio.
- **Rationale**: um menu suporta 20+ empresas (Edge Cases), ao contrário de separadores.
- **Sem confirmação** ao remover: o ficheiro de origem continua no disco e basta voltar a carregá-lo. Acrescentar
  confirmação se a remoção acidental se revelar um problema.

## Desvios durante a implementação

- **R5**: o seletor é um `<select>` nativo com o estilo da caixa de pesquisa, e não um `mat-select`. Faz o mesmo
  (lista longa, teclado, acessível) com menos código e sem o `mat-form-field` à volta.
- **Diagrama vazio**: ao remover a última empresa, o diagrama limpa as caixas. Antes ficava com as da empresa
  removida.
- **Breadcrumb**: uma pessoa sem cargo (ex.: a raiz virtual "Organização" da 003) já não mostra `()`.
- **"Noutras empresas"**: fica limitado a 50 resultados, sem indicar que há mais. Basta afinar a pesquisa;
  acrescentar "e mais N" se fizer falta.
