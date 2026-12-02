import { test, expect, emailUnico } from './support/fixtures'

test.describe('J04 — Exclusão de usuário', () => {
  test('exclui o usuário após confirmar e ele não aparece após recarregar', async ({
    page,
    dados
  }) => {
    const email = emailUnico('j04-confirmar')
    await dados.criarUsuario({ name: 'Usuário para excluir', email })

    await page.goto('/users')
    const linha = page.getByRole('row').filter({ hasText: email })
    await expect(linha).toBeVisible()

    page.once('dialog', dialog => dialog.accept())
    await linha.getByRole('button', { name: 'Excluir' }).click()
    await expect(linha).toBeHidden()

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: email })).toBeHidden()
  })

  test('mantém o usuário após cancelar e ele aparece após recarregar', async ({
    page,
    dados
  }) => {
    const email = emailUnico('j04-cancelar')
    await dados.criarUsuario({ name: 'Usuário para manter', email })

    await page.goto('/users')
    const linha = page.getByRole('row').filter({ hasText: email })
    await expect(linha).toBeVisible()

    page.once('dialog', dialog => dialog.dismiss())
    await linha.getByRole('button', { name: 'Excluir' }).click()
    await expect(linha).toBeVisible()

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: email })).toBeVisible()
  })
})
