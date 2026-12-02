# Relatório — Testes de integração com IA generativa

**Aluno(s):**
**Ferramenta de IA utilizada:** GitHub Copilot
**Atividade:** Backend API03, API04 e API05; Frontend RF08 e RF09 (componente Users)

## 1. Tabela de casos (elaborada sem IA)

| # | Estado inicial | Requisição | Resposta esperada | Efeito no banco |
|---|----------------|------------|-------------------|-----------------|
| 1 | Categoria sem tarefas existe | `DELETE /api/categories/<id>` | `200`, `{ success: true }` | Categoria removida |
| 2 | Categoria com tarefa existe | `DELETE /api/categories/<id>` | `400`, `{ success: false }` | Categoria e tarefa permanecem |
| 3 | Categoria inexistente | `DELETE /api/categories/categoria-inexistente` | `404`, `{ success: false }` | Nenhuma alteração |
| 4 | Não existe categoria chamada Lazer | `POST /api/categories` com nome Lazer | `201`, usuário/categoria criada | Nova categoria gravada |
| 5 | Existe categoria `" trabalho "` | `POST /api/categories` com `"  TrAbAlHo  "` | `409`, `{ success: false }` | Nenhuma categoria criada |
| 6 | Tarefa PENDING existe | `PUT /api/tasks/<id>` com status IN_PROGRESS | `200`, status no corpo | Status alterado para IN_PROGRESS |
| 7 | Tarefa COMPLETED existe | `PUT /api/tasks/<id>` com status PENDING | `400`, `{ success: false }` | Status permanece COMPLETED |
| 8 | Tarefa inexistente | `PUT /api/tasks/tarefa-inexistente` com status IN_PROGRESS | `404`, `{ success: false }` | Nenhuma alteração |
| 9 | Lista inicial vazia; POST disponível | Abrir/criar usuário válido pela interface | Usuário enviado em POST e exibido após recarga | Usuário criado na API real; no frontend, MSW simula o banco |
| 10 | Lista inicial vazia; API POST responde 409 | Criar usuário já cadastrado pela interface | Mensagem “Email já cadastrado”; formulário permanece aberto | Nenhum usuário criado; dados do formulário preservados |

## 2. Prompt utilizado

```
Backend: Crie testes de integração Vitest/Supertest para API03, API04 e API05,
derivando resultados de docs/especificacao.md, usando banco PostgreSQL real por
resetDb(), verificando resposta HTTP e efeito no banco. Não altere src/. Marque
com it.fails apenas os testes que seguem o contrato e demonstram defeito real.

Frontend: Crie testes de integração Vitest/Testing Library/MSW para RF08 e RF09
do componente Users. Use userEvent e getByLabelText; para RF08 valide o corpo do
POST e a recarga da lista; para RF09 valide a mensagem, o formulário aberto e os
dados preservados. Não altere src/.
```

## 3. Revisão do teste gerado

| Problema encontrado no teste gerado | Ajuste solicitado ou realizado |
|-------------------------------------|--------------------------------|
| API04 normalização não era aplicada pelo teste inicial | Caso passou a usar nomes com espaços e caixa diferentes e verificar contagem no banco |
| API05 precisava verificar efeito no banco, não só resposta | Adicionada consulta ao Prisma após `PUT` |
| RF09 exige mapeamento específico do erro 409 | Teste verifica texto em português e permanência dos dados |
| Checklist exige que testes contratuais não sejam “corrigidos” | Divergências foram mantidas e marcadas com `it.fails` |

## 4. Resultados

- Testes criados: 10 (8 backend + 2 frontend) para esta atividade
- Testes aprovados: a registrar após a execução
- Testes reprovados: a registrar após a execução
- Cobertura de linhas da unidade: não aplicável nesta atividade
- Score de mutação/backend ou resultado da sabotagem manual/frontend: a registrar após as sabotagens

## 5. Defeitos encontrados (divergências entre especificação e código)

| Regra | Comportamento especificado | Comportamento observado | Teste que evidencia |
|-------|----------------------------|-------------------------|---------------------|
| RN03/API04 | Nome normalizado duplicado deve responder 409 e não criar registro | Pendente de execução; o código não aplica normalização antes de criar | `it.fails` em `categoriesTasks.int.test.ts`, API04 |
| RN01/RN04/API05 | COMPLETED → PENDING deve responder 400 e não alterar status | Pendente de execução; o controller não chama a regra de transição | `it.fails` em `categoriesTasks.int.test.ts`, API05 |
| RF09 | 409 deve mostrar “Email já cadastrado” e manter o formulário/dados | Pendente de execução; o componente mostra “Erro ao salvar usuário” | `it.fails` em `Users.create.int.test.tsx`, RF09 |
