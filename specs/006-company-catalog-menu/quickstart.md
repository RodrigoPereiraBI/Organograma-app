# Quickstart — 006-company-catalog-menu

## Preparar

```bash
npm start            # http://localhost:4200
npx ng test --watch=false   # correr a partir de C:\ (não c:\), ver memória do projeto
```

Para os cenários com várias empresas, juntar 2 ou 3 ficheiros a `public/companies/` e ao `catalog.json`
(contracts/catalog.md).

## Cenários

1. **Primeira vez (US1)**: limpar o `localStorage`, abrir a aplicação. O campo "Empresa" mostra a primeira
   empresa do catálogo e a árvore aparece sem carregar ficheiros. Tocar no campo: a lista mostra todas as
   empresas do catálogo, por ordem alfabética.
2. **Mudar de empresa**: escolher outra na lista. A árvore, o diagrama e o detalhe mudam; a lista fecha.
3. **Obter só quando preciso (FR-006)**: no separador Network, só `catalog.json` e a empresa vista são pedidos
   ao arrancar; as outras só quando escolhidas.
4. **Filtro (US2)**: escrever "exe" e depois "EXÉ": as duas mostram "Exemplo". Escrever "zzz": "Nenhuma empresa
   corresponde".
5. **Só teclado (FR-007)**: Tab até ao campo, escrever, setas, Enter: abre a empresa. Escape: fecha e repõe o
   nome.
6. **Carregadas pelo utilizador (US3)**: carregar `beta.json`: aparece "beta" com a marca e o botão de remover.
   Escolher uma do catálogo: o botão de remover desaparece.
7. **Sobreposição (FR-010)**: carregar um ficheiro com o nome de uma do catálogo (ex.: `Exemplo.json`): o menu
   mostra uma só "Exemplo", marcada. Remover: volta a ver-se a do catálogo.
8. **Reabrir (FR-013)**: ver a empresa B, recarregar a página: abre-se B.
9. **Erros**: renomear um ficheiro do catálogo para um que não existe e escolhê-lo: erro, a empresa vista não
   muda e as outras abrem. Partir o `catalog.json`: aviso, e "Ficheiro" e "Colar JSON" continuam a funcionar.
10. **Ecrã pequeno (FR-008)**: DevTools com 375px de largura: o campo e a lista cabem no ecrã e as opções
    escolhem-se com toque (o resto da página pode não caber: feature seguinte).
11. **Sem regressões**: os testes passam; pesquisa, detalhe, diagrama e "Noutras empresas" funcionam como antes.
