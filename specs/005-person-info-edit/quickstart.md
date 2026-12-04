# Quickstart — validar a 005-person-info-edit

```powershell
Set-Location 'C:\repos\Organograma-app'
npm test -- --watch=false
npm start
```

## Testes automáticos

- `diffPerson` seguido de `applyEdit` dá o rascunho. Um rascunho igual à base dá um `PersonEdit` vazio.
- Fusão com uma base nova (FR-010):
  - um cliente novo do ficheiro aparece;
  - um cliente retirado continua retirado;
  - um campo mudado mostra o valor do utilizador;
  - uma pessoa que desapareceu não dá erro.
- Idempotência: `applyEdits(applyEdits(b, e), e)` é igual a `applyEdits(b, e)`.
- `validateDraft`: os emails e telefones do conjunto de casos (válidos e inválidos), campos vazios e nomes
  repetidos.
- `validateOrg` aceita e recusa `contacts` segundo contracts/org-json-contacts.md.
- `readStored` ignora `edits` inválidos com aviso (contracts/storage-edits.md).
- Store:
  - `saveEdit` muda `root()`;
  - a pesquisa encontra o cliente novo;
  - recarregar o mesmo ficheiro mantém as alterações;
  - `exportCurrent()` carregado de novo dá a mesma árvore.

## Cenários manuais

| # | Passos | Esperado |
|---|---|---|
| E1 | Selecionar Ana Silva → Editar → acrescentar o email `ana@empresa.pt` e o telefone `+351 912 345 678` → Guardar | O painel mostra os dois como ligações (mailto/tel) |
| E2 | Editar → email `ana@` | Aparece um erro junto ao campo e o Guardar fica inativo |
| E3 | Acrescentar o cliente "Initech" → Guardar → pesquisar "initech" | Ana Silva aparece nos resultados |
| E4 | Acrescentar o campo "Localização: Lisboa", guardar e depois Editar → Cancelar depois de mudar o valor | Fica "Lisboa" |
| E5 | F5 | Tudo o que foi acrescentado continua lá |
| E6 | Carregar de novo o mesmo ficheiro (`sample-org.json`) | Os contactos, clientes e campos acrescentados continuam lá |
| E7 | Descarregar a empresa → removê-la → carregar o ficheiro descarregado | A empresa volta igual, com tudo o que foi acrescentado |
| E8 | Empresa do draw.io: selecionar "Organização" | Não há botão Editar |
