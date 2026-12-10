# Quickstart: validar a feature 007

## Pré-requisitos

- `npm install`, depois `npm start` (http://localhost:4200).
- Testes: `npx ng test --watch=false`, a partir de `C:\` com o "C" em maiúscula (ver a nota sobre a letra do disco).

## Testes automáticos

`npx ng test --watch=false` passa, incluindo os casos novos em `org.spec.ts` e `companies.spec.ts`:
validação de tipo de `phone`/`email`/`category`, `isEmail`, `emailWarnings`, `categoryOf`, `groupByCategory`,
`filterGroups`.

## Cenários manuais

1. **Contactos (US1)**: carregar `public/examples/sample-org.json` (passa a ter email e telefone na Ana
   Silva e numa segunda pessoa só com email). Selecionar a Ana: o painel mostra "Email" e "Telefone" e os
   dois são clicáveis (`mailto:`, `tel:`). Selecionar o João Lopes, que não tem contactos: o painel não
   mostra nenhum dos dois rótulos.
2. **Ficheiro antigo (FR-007)**: colar um JSON sem os campos novos. Carrega e não aparecem avisos.
3. **Email inválido (FR-003)**: colar um JSON com `"email": "ana@"`. Carrega com um aviso que diz o nome da
   pessoa, e o painel não mostra o email.
4. **Tipo errado**: colar um JSON com `"phone": 123`. Aparece o erro `Nó "<id>": "phone" tem de ser texto.`
   e a empresa que estava à vista não muda.
5. **Categorias (US2)**: carregar três ficheiros, dois com `"category": "Banca"` (um deles com
   `"banca "`) e um sem categoria. O seletor mostra o grupo "Banca" com as duas empresas e o grupo "Sem
   categoria" no fim.
6. **Filtro (US2)**: escolher "Banca" no filtro. O seletor fica só com as duas e, se a empresa à vista era a
   outra, muda para a primeira de "Banca". Escolher "Todas": voltam as três.
7. **Sem categorias**: com só empresas sem categoria, o seletor está igual a hoje e o filtro não aparece.
8. **Persistência (FR-010)**: recarregar a página. As categorias, os contactos e os grupos continuam lá.
