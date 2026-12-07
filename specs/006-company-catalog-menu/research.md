# Research — 006-company-catalog-menu

## R1. Onde vive o catálogo

- **Decision**: um ficheiro `public/companies/catalog.json` com a lista `[{ "name": "...", "file": "..." }]` e os
  ficheiros das empresas na mesma pasta (`public/companies/*.json`). O exemplo atual
  (`public/examples/sample-org.json`) passa para `public/companies/exemplo.json` e fica no catálogo.
- **Rationale**: acrescentar uma empresa = copiar o ficheiro para a pasta e juntar uma linha ao `catalog.json`
  (FR-002, SC-003). Sem build nem código. Os ficheiros são servidos como estáticos, como o exemplo hoje.
- **Alternatives**: listar a pasta automaticamente (o browser não consegue listar uma pasta estática; exigiria um
  passo de build); importar os JSON no bundle (cada empresa nova obrigaria a rebuild e tornaria o bundle maior
  com N empresas).

## R2. Quando se obtêm os dados

- **Decision**: o `catalog.json` é obtido ao arrancar. O ficheiro de cada empresa só é obtido quando ela é
  escolhida pela primeira vez (FR-006) e fica em memória nesta sessão. Não é guardado no `localStorage`.
- **Rationale**: com N empresas, arrancar não fica mais lento; o catálogo é sempre a versão atual (Assumptions).
- **Consequência**: a pesquisa noutras empresas (FR-011) só abrange as empresas do catálogo já abertas nesta
  sessão, mais as carregadas pelo utilizador. Obter todas para pesquisar fica para quando for pedido.

## R3. Estado no `OrgStore`

- **Decision**: `companies` continua a ser só as empresas do utilizador (guardadas, feature 004). Novos signals:
  `catalog` (as entradas do `catalog.json`) e `fetched` (as empresas do catálogo já obtidas). Um `computed`
  `all` junta `fetched` e `companies`; com o mesmo nome, ganha a do utilizador (FR-010). `root` passa a derivar de
  `all` em vez de `companies`; as vistas não mudam.
- **Mudar de empresa**: `open(name)` faz `switchTo` se a empresa já estiver em `all`; se for do catálogo e ainda
  não tiver sido obtida, obtém-na, valida (`parseInput`, como qualquer input) e só depois muda. Uma falha mostra
  o erro e não muda nada.
- **Remover**: só empresas do utilizador (FR-009). Se tiver o nome de uma do catálogo, a vista fica nesse nome
  e passa a mostrar a do catálogo (obtida se for preciso).
- **Alternatives**: misturar as do catálogo em `companies` com um campo `origin` (o `effect` que guarda teria de
  as filtrar, e um catálogo atualizado ficaria tapado pela cópia guardada).

## R4. Componente do menu

- **Decision**: `mat-autocomplete` do Angular Material num campo de texto no topo. O campo mostra o nome da
  empresa vista; ao focar ou tocar, abre a lista de todas as empresas; escrever filtra; escolher abre a empresa,
  fecha a lista e devolve o nome ao campo. Substitui o `<select>` da feature 004.
- **Rationale**: o autocomplete já é um combobox acessível (setas, Enter, Escape, `aria-activedescendant`,
  FR-007), já tem opções com 48px de altura (alvos de toque, FR-008) e scroll na lista. Já está instalado:
  nenhuma dependência nova.
- **Alternatives**: `mat-menu` com um campo de filtro dentro (o menu não foi feito para ter input; a navegação
  por teclado com filtro teria de ser escrita à mão); um `<select>` nativo (sem filtro, FR-005); um diálogo de
  ecrã inteiro (mais código; fica para a feature de mobile, se for preciso).
- **Marca das empresas do utilizador** (FR-004): um ícone `upload_file` à direita na opção, com texto
  acessível "carregada por si".
- **Ecrã pequeno**: o painel tem `max-width: 100vw` e o campo encolhe (`min-w-0`), para nunca sair do ecrã.

## R5. Filtro

- **Decision**: `filterNames(entries, q)` puro: compara sem maiúsculas nem acentos
  (`normalize('NFD')` e retirar as marcas diacríticas). Ordem alfabética com `localeCompare(…, 'pt')`.
- **Nota**: a pesquisa de pessoas (feature 001) continua sem ignorar acentos; mudar isso não é desta feature.

## R6. Última empresa vista

- **Decision**: o nome da empresa vista é guardado em `localStorage` (`orgchart.current`). Ao arrancar, se esse
  nome existir no catálogo ou nas do utilizador, abre-se; senão, a primeira do menu (FR-013). Um nome guardado
  é só texto; usa-se apenas para comparar com nomes conhecidos.

## R7. Botão "Carregar exemplo"

- **Decision**: sai. O exemplo passa a ser uma empresa do catálogo. "Ficheiro" e "Colar JSON" ficam.

## R8. Constituição

- **Decision**: emenda PATCH para a **v2.1.1**: o princípio II passa a dizer que o JSON entra por upload, texto
  colado ou pelo catálogo em `public/companies/` (em vez de "o exemplo em `public/examples/`"). Só clarifica as
  entradas; nenhum princípio muda. A task T001 da feature 005 continua a apontar para a v2.2.0.
