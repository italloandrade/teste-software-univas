# Relatório — Testes E2E das jornadas de usuário

**Aluno(s):**
**Ferramenta de IA utilizada:** GitHub Copilot
**Atividade:** Jornadas J03, J04, J05 e J06

## 1. Casos E2E

| # | Jornada | Preparação | Passos do usuário | Após recarregar |
|---|---------|------------|-------------------|-----------------|
| 1 | J03 — Edição de usuário | Usuário criado pela fixture `dados` | Clicar em Editar, trocar o nome e clicar em Atualizar | Nome novo aparece e nome anterior não aparece |
| 2 | J04 — Exclusão confirmada | Usuário criado pela fixture `dados` | Clicar em Excluir e confirmar | Usuário não aparece |
| 3 | J04 — Exclusão cancelada | Usuário criado pela fixture `dados` | Clicar em Excluir e cancelar | Usuário permanece na lista |
| 4 | J05 — Cadastro de categoria | Categoria criada pela interface | Preencher Nome e Descrição e clicar em Criar | Categoria e descrição aparecem |
| 5 | J05 — Edição de categoria | Categoria criada pela fixture `dados` | Clicar em Editar, alterar Nome e Descrição e clicar em Atualizar | Novos valores aparecem e nome anterior não aparece |
| 6 | J05 — Exclusão confirmada | Categoria criada pela fixture `dados` | Clicar em Excluir e confirmar | Categoria não aparece |
| 7 | J05 — Exclusão cancelada | Categoria criada pela fixture `dados` | Clicar em Excluir e cancelar | Categoria permanece na lista |
| 8 | J06 — Categoria em uso | Categoria, usuário e tarefa relacionados criados pela fixture `dados` | Clicar em Excluir e confirmar | Mensagem de erro aparece e a categoria permanece |

## 2. Revisão dos testes

- Os testes usam as jornadas da especificação como oráculo, a fixture `dados` para preparar e limpar registros e verificações pela interface.
- Os testes de cadastro e edição de categoria usam `getByLabel`, como exige RNF01.
- A execução mostrou que `getByLabel('Nome:')` não localiza o campo de categoria. Os testes J05 de cadastro e edição mantêm as asserções e estão marcados com `test.fail()`; não foram alterados para passar.
- Exclusões confirmadas e canceladas usam `page.once('dialog', ...)` e verificam a persistência após recarregar.

## 3. Resultados

Comando: `npm run test:e2e`

- Resultado: 12 testes aprovados pelo Playwright; 10 passaram normalmente e 2 foram executados como falhas esperadas (`test.fail()`), sem falhas inesperadas.
- Jornadas cobertas neste relatório: J03, J04, J05 e J06.
- Defeito identificado: RNF01, campos da tela de Categorias não são localizáveis pelo rótulo Nome; evidenciado pelos testes J05 de cadastro e edição.

Repetição: `npm run test:e2e -- --repeat-each=5`

- Resultado: 60 execuções aprovadas pelo Playwright; 50 passaram normalmente e 10 foram falhas esperadas, sem intermitências.
- Sabotagens manuais do frontend: não executadas, pois exigiriam alterar código de produção em `src/`, proibido pelas instruções do projeto.
