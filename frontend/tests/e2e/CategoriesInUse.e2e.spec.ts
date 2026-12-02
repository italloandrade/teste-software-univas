import { test, expect, unico, emailUnico } from './support/fixtures'

test.describe('J06 — Categoria em uso', () => {
  test('recusa excluir categoria com tarefa e mantém após recarregar', async ({
    page,
    dados
  }) => {
    const nomeCategoria = unico('Categoria J06')
    const categoria = await dados.criarCategoria({
      name: nomeCategoria,
      description: 'Categoria associada a uma tarefa'
    })
    const usuario = await dados.criarUsuario({
      name: unico('Usuário J06'),
      email: emailUnico('j06')
    })
    await dados.criarTarefa({
      title: unico('Tarefa J06'),
      userId: usuario.id,
      categoryId: categoria.id
    })

    await page.goto('/categories')
    const linha = page.getByRole('row').filter({ hasText: nomeCategoria })
    await expect(linha).toBeVisible()

    page.once('dialog', dialog => dialog.accept())
    await linha.getByRole('button', { name: 'Excluir' }).click()
    await expect(page.getByText(/erro/i)).toBeVisible()
    await expect(linha).toBeVisible()

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nomeCategoria })).toBeVisible()
  })
})
