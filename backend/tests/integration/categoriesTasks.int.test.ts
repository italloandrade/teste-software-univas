import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import app from '../../src/app'
import { prisma, resetDb, seedUserAndCategory } from './helpers/db'

describe('API03 — DELETE /api/categories/:id', () => {
  beforeEach(async () => {
    await resetDb()
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('exclui uma categoria sem tarefas e remove o registro do banco', async () => {
    const categoria = await prisma.category.create({ data: { name: 'Estudos' } })

    const res = await request(app).delete(`/api/categories/${categoria.id}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(await prisma.category.findUnique({ where: { id: categoria.id } })).toBeNull()
  })

  it('impede a exclusão de categoria com tarefa e mantém categoria e tarefa', async () => {
    const { user, category } = await seedUserAndCategory()
    const tarefa = await prisma.task.create({
      data: {
        title: 'Ler a especificação',
        userId: user.id,
        categoryId: category.id
      }
    })

    const res = await request(app).delete(`/api/categories/${category.id}`)

    expect(res.status).toBe(400)
    expect(res.body).toMatchObject({ success: false })
    expect(await prisma.category.findUnique({ where: { id: category.id } })).not.toBeNull()
    expect(await prisma.task.findUnique({ where: { id: tarefa.id } })).not.toBeNull()
  })

  it('responde 404 para uma categoria inexistente', async () => {
    const res = await request(app).delete('/api/categories/categoria-inexistente')

    expect(res.status).toBe(404)
    expect(res.body).toMatchObject({ success: false })
  })
})

describe('API04 — POST /api/categories', () => {
  beforeEach(async () => {
    await resetDb()
  })

  it('cria uma categoria com nome inédito', async () => {
    const res = await request(app)
      .post('/api/categories')
      .send({ name: 'Lazer', description: 'Atividades recreativas' })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toMatchObject({ name: 'Lazer' })
    expect(await prisma.category.findUnique({ where: { name: 'Lazer' } })).not.toBeNull()
  })

  it.fails('impede nome duplicado após normalização e não cria categoria', async () => {
    await prisma.category.create({ data: { name: ' trabalho ' } })

    const res = await request(app)
      .post('/api/categories')
      .send({ name: '  TrAbAlHo  ' })

    expect(res.status).toBe(409)
    expect(res.body.success).toBe(false)
    expect(await prisma.category.count()).toBe(1)
  })
})

describe('API05 — PUT /api/tasks/:id', () => {
  beforeEach(async () => {
    await resetDb()
  })

  it('aceita PENDING para IN_PROGRESS e grava o novo status', async () => {
    const { user, category } = await seedUserAndCategory()
    const tarefa = await prisma.task.create({
      data: {
        title: 'Começar estudo',
        status: 'PENDING',
        userId: user.id,
        categoryId: category.id
      }
    })

    const res = await request(app)
      .put(`/api/tasks/${tarefa.id}`)
      .send({ status: 'IN_PROGRESS' })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('IN_PROGRESS')
    expect((await prisma.task.findUnique({ where: { id: tarefa.id } }))?.status).toBe('IN_PROGRESS')
  })

  it.fails('impede COMPLETED para PENDING e mantém o status no banco', async () => {
    const { user, category } = await seedUserAndCategory()
    const tarefa = await prisma.task.create({
      data: {
        title: 'Estudo concluído',
        status: 'COMPLETED',
        userId: user.id,
        categoryId: category.id
      }
    })

    const res = await request(app)
      .put(`/api/tasks/${tarefa.id}`)
      .send({ status: 'PENDING' })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect((await prisma.task.findUnique({ where: { id: tarefa.id } }))?.status).toBe('COMPLETED')
  })

  it('responde 404 para uma tarefa inexistente', async () => {
    const res = await request(app)
      .put('/api/tasks/tarefa-inexistente')
      .send({ status: 'IN_PROGRESS' })

    expect(res.status).toBe(404)
    expect(res.body).toMatchObject({ success: false })
  })
})
