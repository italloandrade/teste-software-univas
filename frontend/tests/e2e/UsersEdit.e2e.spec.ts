import { test, expect, emailUnico, unico } from './support/fixtures'

test.describe('J03 — Edição de usuário', () => {
  test('atualiza o nome do usuário e mantém a alteração após recarregar', async ({
    page,
    dados
  }) => {
    const nomeOriginal = unico('Usuário J03 original')
    const nomeAtualizado = unico('Usuário J03 atualizado')
    const email = emailUnico('j03')
    await dados.criarUsuario({ name: nomeOriginal, email })

    await page.goto('/users')
    const linhaOriginal = page.getByRole('row').filter({ hasText: email })
    await expect(linhaOriginal).toBeVisible()
    await linhaOriginal.getByRole('button', { name: 'Editar' }).click()

    await page.getByLabel('Nome:').fill(nomeAtualizado)
    await page.getByRole('button', { name: 'Atualizar' }).click()

    const linhaAtualizada = page.getByRole('row').filter({ hasText: email })
    await expect(linhaAtualizada).toContainText(nomeAtualizado)
    await expect(page.getByRole('row').filter({ hasText: nomeOriginal })).toHaveCount(0)

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: email })).toContainText(
      nomeAtualizado
    )
    await expect(page.getByRole('row').filter({ hasText: nomeOriginal })).toHaveCount(0)
  })
})
