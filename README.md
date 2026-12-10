# Organigrama-app

Aplicação estilo organigrama de clientes

## Utilização

- **Carregar uma empresa**: "Ficheiro" (JSON aninhado ou export JSON do draw.io), ou "Colar JSON". Um ficheiro com uma lista de empresas (`[{ "name", "root" }]`) carrega-as todas de uma vez; voltar a carregá-lo atualiza-as sem perder as edições de cada um.
  Cada carregamento acrescenta uma empresa; o nome é o do ficheiro sem extensão (sem ficheiro, o da pessoa no topo).
  Carregar um ficheiro com o mesmo nome substitui essa empresa.
- **draw.io**: em cada caixa, a 1.ª linha é o nome e as seguintes o cargo. `Clientes: A, B` dá os clientes, e
  outras linhas `Chave: valor` (ex.: `Email: …`, `Tel: …`) aparecem no detalhe; os emails e telefones são clicáveis.
- **Diagrama**: "Empilhar subordinados" põe numa coluna, por baixo do chefe, as pessoas sem equipa. Útil em equipas
  grandes; a escolha fica guardada.
- **Mudar de empresa**: seletor no topo. O ícone 🗑 ao lado remove a empresa vista.
- **Pesquisar**: nome, cargo ou cliente. Os resultados de outras empresas aparecem em "Noutras empresas".
- **Onde ficam os dados**: só neste browser (`localStorage`, chave `orgchart.companies.v1`). Nada sai do computador.
  Limpar os dados do site no browser apaga as empresas; os ficheiros originais continuam a ser a fonte.

Contexto e decisões: [docs/handoff.md](docs/handoff.md). Constituição: [.specify/memory/constitution.md](.specify/memory/constitution.md).

```powershell
npm start              # dev server
npm test -- --watch=false
```

> No Windows, corre os testes a partir de `C:\` (maiúsculo). Com `c:\`, o Vitest falha com "failed to find the runner".
