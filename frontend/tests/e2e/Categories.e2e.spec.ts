import { test, expect, unico } from './support/fixtures'

test.describe('J05 — Cadastro, edição e exclusão de categoria', () => {
  test.fail('cria uma categoria e ela permanece na lista após recarregar', async ({
    page,
    dados
  }) => {
    const nome = unico('Categoria J05 criada')
    const descricao = unico('Descrição J05')

    await page.goto('/categories')
    await page.getByRole('button', { name: 'Adicionar Categoria' }).click()
    const campoNome = page.getByLabel('Nome:')
    await expect(campoNome).toBeVisible()
    await campoNome.fill(nome)
    await page.getByLabel('Descrição:').fill(descricao)
    await page.getByRole('button', { name: 'Criar' }).click()
    await dados.registrarCategoriaPorNome(nome)

    const linha = page.getByRole('row').filter({ hasText: nome })
    await expect(linha).toContainText(descricao)

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nome })).toContainText(
      descricao
    )
  })

  test.fail('edita uma categoria e a alteração permanece após recarregar', async ({
    page,
    dados
  }) => {
    const nomeOriginal = unico('Categoria J05 original')
    const nomeAtualizado = unico('Categoria J05 atualizada')
    const descricaoAtualizada = unico('Descrição J05 atualizada')
    await dados.criarCategoria({ name: nomeOriginal, description: 'Descrição original' })

    await page.goto('/categories')
    const linhaOriginal = page.getByRole('row').filter({ hasText: nomeOriginal })
    await expect(linhaOriginal).toBeVisible()
    await linhaOriginal.getByRole('button', { name: 'Editar' }).click()

    const campoNome = page.getByLabel('Nome:')
    await expect(campoNome).toBeVisible()
    await campoNome.fill(nomeAtualizado)
    await page.getByLabel('Descrição:').fill(descricaoAtualizada)
    await page.getByRole('button', { name: 'Atualizar' }).click()

    const linhaAtualizada = page.getByRole('row').filter({ hasText: nomeAtualizado })
    await expect(linhaAtualizada).toContainText(descricaoAtualizada)
    await expect(page.getByRole('row').filter({ hasText: nomeOriginal })).toHaveCount(0)

    await page.reload()
    await expect(
      page.getByRole('row').filter({ hasText: nomeAtualizado })
    ).toContainText(descricaoAtualizada)
    await expect(page.getByRole('row').filter({ hasText: nomeOriginal })).toHaveCount(0)
  })

  test('exclui uma categoria após confirmar e ela não aparece após recarregar', async ({
    page,
    dados
  }) => {
    const nome = unico('Categoria J05 excluir')
    await dados.criarCategoria({ name: nome })

    await page.goto('/categories')
    const linha = page.getByRole('row').filter({ hasText: nome })
    await expect(linha).toBeVisible()

    page.once('dialog', dialog => dialog.accept())
    await linha.getByRole('button', { name: 'Excluir' }).click()
    await expect(linha).toBeHidden()

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeHidden()
  })

  test('mantém a categoria após cancelar e ela aparece após recarregar', async ({
    page,
    dados
  }) => {
    const nome = unico('Categoria J05 manter')
    await dados.criarCategoria({ name: nome })

    await page.goto('/categories')
    const linha = page.getByRole('row').filter({ hasText: nome })
    await expect(linha).toBeVisible()

    page.once('dialog', dialog => dialog.dismiss())
    await linha.getByRole('button', { name: 'Excluir' }).click()
    await expect(linha).toBeVisible()

    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeVisible()
  })
})
