# Research: Edição da árvore no painel esquerdo

Não há `NEEDS CLARIFICATION` no Technical Context. Estas são as decisões de desenho.

## R1. Guardar as edições, não a árvore editada

- **Decision**: cada empresa guarda `root`, a base tal como veio do ficheiro, e `edits`, um registo **por pessoa**
  (`Record<id, PersonEdit>`) mais a categoria. A árvore vista é sempre `applyEdits(root, edits)`. Ao voltar a
  carregar o ficheiro, troca-se a base e mantêm-se os `edits` (FR-014).
- **Rationale**: é o que a clarificação 2B pede, e é a mesma ideia da 005 (research R1). Os campos que o editor não
  mudou continuam a vir do ficheiro.
- **Alternatives considered**:
  - Guardar a árvore editada é o mais simples, mas perde as edições na próxima carga, o que contraria a 2B.
  - Um registo de operações por ordem (log) pode crescer sem limite, e repetir uma operação antiga num ficheiro novo
    é mais difícil de explicar do que um estado por pessoa.

## R2. Forma do `PersonEdit`: um registo por pessoa, três aspetos

```ts
interface PersonEdit {
  fields?: Partial<Pick<OrgNode, 'name' | 'role' | 'phone' | 'email' | 'clients' | 'info'>>;
  parent?: string;                    // chefia desejada (pessoa acrescentada ou movida)
  removed?: 'reassign' | 'cascade';
}
```

- **Pessoa acrescentada**: é um `PersonEdit` com `parent` e `fields.name`, para um id que **não existe** na base.
- **Pessoa movida**: é um `PersonEdit` com `parent`, para um id que **existe** na base. Assim, acrescentar e mover são
  a mesma coisa: "esta pessoa fica por baixo de X". Só muda o que acontece quando X não existe (R3).
- **Campos**: cada campo substitui o da base por inteiro. Os clientes e os campos livres são um campo cada, que é o
  "campo a campo" do FR-014. Não há deltas de add/remove dentro de uma lista, como na 005: é menos código, e o
  editor vê exatamente o que gravou. Um texto vazio, uma lista vazia ou um mapa vazio querem dizer que o campo foi
  apagado.
- **Idempotência** (FR-014, último ponto): uma pessoa acrescentada cujo id já esteja na base, por exemplo num
  ficheiro descarregado, não é criada de novo. Os `parent` e `fields` aplicados sobre ela dão o mesmo resultado.

## R3. `applyEdits(base, edits)`: ordem e falhas

A função é pura e devolve `{ root, warnings }`. Não altera a base: trabalha numa cópia. Os passos, por esta ordem:

1. Copia a base para um mapa `id → nó`, com a lista de filhos e a chefia de cada um.
2. **Criar**: para cada id com `parent` que não está na base, cria um nó a partir de `fields`, ainda sem chefia.
3. **Chefias**, pela ordem das entradas:
   - Se o alvo existe e não cria um ciclo (o alvo não é o próprio nem alguém da sua equipa), a pessoa passa para o
     fim dos filhos do alvo.
   - Se não, uma pessoa **acrescentada** vai para a raiz, com aviso. Uma pessoa **movida** fica onde está, com aviso.
4. **Remoções**, pela ordem das entradas, ignorando a raiz:
   - `reassign` põe os filhos no lugar da pessoa removida, na mesma posição.
   - `cascade` retira a subárvore.
   - Uma remoção de um id que já não existe não faz nada e não dá aviso: a pessoa já não está lá.
5. **Campos**: aplica `fields` às pessoas que existem. Os campos vazios são retirados do nó.
   - Um id da base com `fields` mas sem `parent`, que já não existe no ficheiro, dá um aviso:
     `Edições de "<nome>" não aplicadas: a pessoa já não está no ficheiro.`
6. **Categoria**: se `edits.category` estiver definida, substitui a da raiz. O valor `''` retira-a.

Os avisos não apagam nada: a edição fica guardada e é tentada outra vez no próximo carregamento (FR-014).

## R4. Ids das pessoas novas

- **Decision**: `crypto.randomUUID()`, uma função nativa que não precisa de dependências. O editor nunca vê o id.
- **Rationale**: tem de ser único entre carregamentos e browsers, para a idempotência do R2 funcionar com ficheiros
  descarregados.

## R5. Onde fica a UI: no painel de detalhe (revisto a pedido do utilizador)

- **Decisão atual**: o painel de detalhe (direito) mostra no topo os botões Editar, Acrescentar
  subordinado, Mudar chefia e Remover. Editar torna os campos visíveis em inputs no próprio sítio (nome e cargo no
  cabeçalho, contactos, clientes, informação); Chefe/Subordinados/Total ficam só de leitura. Acrescentar usa o mesmo
  layout vazio. Ao guardar, o painel volta à leitura com os valores novos. Categoria, Descarregar e Descartar ficam no
  cabeçalho da aplicação, junto ao toggle (são da organização; o painel só existe com uma pessoa selecionada). A
  categoria usa um `prompt()` nativo. Trocar de pessoa ou fechar o painel com uma edição aberta pede confirmação.

### Decisão original (substituída): no painel esquerdo, sobre a pessoa selecionada

- **Decision**: com o modo de edição ligado, aparece no topo do painel esquerdo (por cima da árvore) uma barra com:
  - ações da pessoa selecionada: **Acrescentar subordinado**, **Editar**, **Mudar chefia**, **Remover**;
  - ações da organização: **Categoria**, **Descarregar**, **Descartar edições**.

  Cada ação abre, no mesmo sítio, um pequeno formulário (`tree-editor.ts`, um único componente com um `@switch` por
  tipo). A árvore em si não muda.
- **Rationale**: botões em cada linha de 30 px enchem a árvore e complicam o teclado. Agir sobre a seleção reutiliza
  o clique e o teclado que a árvore já tem. Tudo fica no painel esquerdo (FR-001) e o diagrama não tem controlos
  (princípio IV).
- **Ações indisponíveis**: na raiz não há Mudar chefia nem Remover (FR-008/FR-009). Na raiz virtual `__org__`
  (draw.io) há só Acrescentar subordinado.

## R6. Formulário sem `@angular/forms`

- **Decision**: são inputs nativos, ligados a um rascunho em signals locais, como na 005 (research R4):
  - nome, cargo, telefone e email: `<input>`;
  - **clientes**: um `<textarea>`, um cliente por linha;
  - **campos livres**: um `<textarea>`, uma linha `Nome: valor` cada.

  A validação é uma função pura, `validateDraft`, e o botão Guardar fica inativo enquanto houver erros. Os erros
  mostram-se junto ao campo.
- **Regras**:
  - o nome é obrigatório;
  - o email, se estiver preenchido, segue `isEmail` (007);
  - cada linha de campo livre tem de ter `:` e um nome e um valor não vazios, e os nomes não se podem repetir;
  - os clientes repetidos (trim + minúsculas) fundem-se, ficando a primeira forma escrita.
- **Rationale**: as listas em texto, uma por linha, poupam a UI de acrescentar e remover linhas. É a forma mais curta
  que cobre o FR-006. Se não chegar, passa-se a linhas dinâmicas depois.

## R7. Remover e mudar chefia

- **Remover sem equipa**: um `confirm()` nativo.
- **Remover com equipa**: o editor mostra "Remover X? Tem N pessoas abaixo." e três botões: **Passar para «chefia»**,
  **Remover tudo** e **Cancelar**. O `confirm()` só tem duas respostas, por isso não chega aqui.
- **Mudar chefia**: um `<select>` com as chefias válidas (`validBosses`: todas as pessoas menos a própria, a sua equipa
  e a chefia atual), com o texto "Nome — Cargo" (spec, Edge Cases). A interface só oferece opções válidas, e o
  `applyEdits` volta a verificar os ciclos (FR-003).
- **Depois de remover**: a seleção passa para a chefia da pessoa removida.

## R8. Edições a meio (o modo de edição foi retirado a pedido do utilizador)

- `editing` (a ação aberta) é um signal no `OrgStore` e não é guardado.
- Desligar o modo, mudar de organização ou remover a pessoa que se está a editar, com um formulário aberto, pede um
  `confirm()` (FR-004, spec Edge Cases). Se o editor cancelar, nada muda.

## R9. Pesquisa ativa ao acrescentar

- Se, depois de guardar uma pessoa nova, ela não aparecer na árvore filtrada (`!matches(...)` e nenhuma das chefias
  bate na pesquisa), o editor mostra a nota "A pessoa foi acrescentada, mas a pesquisa ativa esconde-a.", até à
  próxima ação.

## R10. Descarregar e descartar

- **Descarregar**: `JSON.stringify(root visto, null, 2)` num `Blob`, descarregado com `<a download="<empresa>.json">`
  (005 research R6). A raiz virtual `__org__` sai como uma pessoa normal, e ao voltar a carregar o ficheiro dá a
  mesma árvore.
- **Descartar**: um `confirm()` e depois `edits = undefined` na empresa vista.

## R11. Avisos das edições

- **Decision**: os avisos do `applyEdits` são um `computed` do store (`editWarnings`). A lista de avisos que já existe
  no `json-loader` passa a mostrar `[...warnings(), ...editWarnings()]`.
- **Rationale**: os avisos refletem sempre o estado atual. Desaparecem quando a edição volta a poder aplicar-se, ou
  quando o editor descarta as edições.

## R12. Constituição

- A secção "Restrições Técnicas" diz "Fora de âmbito na v1: edição", e o princípio III diz que o JSON carregado é a
  fonte única da verdade.
- **Decision**: emendar para a **v2.2.0** (MINOR: alarga regras, sem retirar princípios).
  - **III**: a fonte é o JSON carregado **mais as edições guardadas para ele**. As vistas derivam de
    `applyEdits(base, edits)`.
  - **Restrições**: "Fora de âmbito: virtual scroll." A edição passa a estar em âmbito, mas só a partir da árvore. O
    princípio IV continua igual.
