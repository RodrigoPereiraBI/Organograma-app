# Quickstart — validar a 003-drawio-import

```powershell
Set-Location 'C:\repos\Organograma-app'
npm test -- --watch=false
npm start
```

## Testes automáticos

- O exemplo real, com nomes fictícios (fixture em `src/app/drawio.spec.ts`), dá a raiz "Organização" com
  Daniel Moura e Sérgio Alves, Tomás Vieira debaixo de Daniel Moura, e 3 avisos de setas mais 1 de raízes.
- O label com 3 linhas dá o cargo "IT Infra Coordinator". `Clientes: ACME, Globex` dá `["ACME","Globex"]`.
- Os ficheiros com 2 chefes ou com ciclo lançam erro com a mensagem do contrato.
- Os testes da 001 continuam a passar.

## Cenários manuais

| #   | Passos                                                                                     | Esperado                                                                                             |
| --- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| D1  | Colar o exemplo real e carregar                                                            | A árvore aparece com "Organização" no topo e os avisos por baixo dos botões                          |
| D2  | Corrigir a seta `e19` (trocar `source` e `target`) e ligar o Sérgio Alves ao CTO; carregar | Raiz Tomás Vieira, sem aviso de raízes. Ficam só os avisos das setas para si próprio e da seta solta |
| D3  | Pesquisar "Nuno"                                                                           | Aparecem Nuno Batista e Nuno Pinto, com a cadeia até à raiz                                          |
| D4  | Carregar a seguir o exemplo da 001                                                         | Os avisos desaparecem e a árvore da 001 aparece                                                      |
| D5  | Colar um export com A → B e B → A                                                          | Erro "Ciclo na hierarquia …" e a árvore anterior fica intacta                                        |
