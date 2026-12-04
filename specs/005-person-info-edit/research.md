# Research — 005-person-info-edit

## R1. Guardar alterações, não a árvore editada

- **Decision**: cada empresa tem `root` (a base, tal como veio do ficheiro) e `edits`, por id de pessoa. Cada
  entrada de `edits` é um `PersonEdit`:
  - `clients`: `{ add, remove }`;
  - `contacts`: `{ add, remove }`;
  - `info`: `{ set, remove }`.

  A árvore vista é `applyEdits(root, edits)`. Ao guardar o formulário, `diffPerson(baseDaPessoa, rascunho)`
  calcula o `PersonEdit` dessa pessoa; se ficar vazio, a entrada é retirada.
- **Rationale**: a clarificação 1A pede que a informação sobreviva a uma nova versão do ficheiro. Com deltas:
  - um cliente novo vindo do ficheiro aparece;
  - um cliente que o utilizador retirou continua retirado;
  - um campo que o utilizador mudou mostra o valor dele (FR-010).

  Guardar a lista final por pessoa esconderia as novidades do ficheiro.
- **Alternatives**: editar a árvore guardada (perde-se na próxima carga); guardar a lista final de cada campo
  (perde as novidades do ficheiro).

## R2. Comparação e repetidos

- **Clientes**: a chave é `trim` + minúsculas; guarda-se o texto como o utilizador o escreveu. Repetidos fundem-se
  (FR-005).
- **Contactos**: a chave é `tipo|etiqueta|valor` normalizada, ou seja, aparada, em minúsculas e, nos telefones, só
  com os dígitos e o `+`.
- **Campos livres**: a chave é o nome, aparado e sensível a maiúsculas, como no JSON. `set` ganha sobre o valor da
  base.
- **Idempotência**: aplicar as mesmas alterações a uma base que já as contém não muda nada. Por isso, exportar,
  carregar e voltar a aplicar dá o mesmo resultado (FR-014, SC-006).

## R3. Validação (FR-003)

- **Email**: `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
- **Telefone**: `^[+\d\s()-]+$`, com pelo menos 6 dígitos.
- **Outro**: etiqueta e valor não vazios.
- **Campo livre**: nome e valor não vazios. Um nome repetido no rascunho dá erro junto ao campo; a spec dizia "o
  segundo substitui o primeiro com aviso", e um erro antes de guardar é mais simples e mais claro.
- `validateDraft(draft)` devolve um mapa de erros por campo. O botão Guardar fica inativo enquanto houver erros.

## R4. Formulário

- **Decision**: o componente `person-form` recebe a pessoa vista e mantém um **rascunho** num signal local, com
  listas de contactos, clientes e campos. Ao guardar chama `store.saveEdit(id, draft)`; ao cancelar, descarta o
  rascunho.
  - **Inputs**: são simples, ligados com `(input)`.
  - **Tipo de contacto**: é um `<select>` nativo, como o seletor de empresas da 004.
  - **Cliente**: acrescenta-se com Enter ou com o botão "+".
- **Rationale**: são poucos campos e as listas variam de tamanho. Um rascunho com signals é menos código do que um
  `FormArray`, e não precisa de mais uma dependência (`@angular/forms`).

## R5. Mostrar os contactos (FR-004)

- **Email**: `mailto:<valor>`.
- **Telefone**: `tel:<só dígitos e +>`.
- **Outro**: texto simples, ou uma ligação se o valor começar por `http(s)://`, com `target=_blank` e
  `rel=noopener`.
- **Segurança**: nunca há HTML vindo dos dados, só bindings de texto e `href` construídos por `contactHref`. O
  Angular limpa os `href` inseguros.

## R6. Exportar (FR-013)

- **Decision**: `JSON.stringify(root visto, null, 2)` num `Blob`, descarregado com `<a download="<empresa>.json">`.
  É sempre o formato aninhado, com `contacts`, mesmo que a empresa tenha vindo do draw.io.
- **Raiz virtual**: uma empresa do draw.io com a raiz "Organização" exporta-a como uma pessoa normal
  (`id: "__org__"`). Ao carregar o ficheiro de novo, dá a mesma árvore.
