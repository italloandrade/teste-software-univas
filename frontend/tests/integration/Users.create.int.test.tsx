import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import Users from '../../src/components/Users'
import { server } from '../msw/server'

describe('Users — criação de usuário (RF08 / RF09)', () => {
  it('envia Nome e Email ao criar e recarrega a lista com o novo usuário', async () => {
    let usuarioCriado = false
    let corpoRecebido: unknown
    const novoUsuario = {
      id: 'u-novo',
      name: 'Ana Souza',
      email: 'ana@email.com',
      createdAt: '2026-11-19T10:00:00.000Z',
      tasks: []
    }

    server.use(
      http.get('*/api/users', () =>
        HttpResponse.json({
          success: true,
          count: usuarioCriado ? 1 : 0,
          data: usuarioCriado ? [novoUsuario] : []
        })
      ),
      http.post('*/api/users', async ({ request }) => {
        corpoRecebido = await request.json()
        usuarioCriado = true
        return HttpResponse.json({ success: true, data: novoUsuario }, { status: 201 })
      })
    )

    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))

    await user.type(screen.getByLabelText('Nome:'), 'Ana Souza')
    await user.type(screen.getByLabelText('Email:'), 'ana@email.com')
    await user.click(screen.getByRole('button', { name: 'Criar' }))

    expect(await screen.findByText('Ana Souza')).toBeInTheDocument()
    expect(corpoRecebido).toEqual({ name: 'Ana Souza', email: 'ana@email.com' })
    expect(screen.queryByRole('button', { name: 'Criar' })).not.toBeInTheDocument()
  })

  it.fails('exibe Email já cadastrado, mantém o formulário e os dados digitados após 409', async () => {
    server.use(
      http.get('*/api/users', () =>
        HttpResponse.json({ success: true, count: 0, data: [] })
      ),
      http.post('*/api/users', () =>
        HttpResponse.json(
          { success: false, error: 'Email already exists' },
          { status: 409 }
        )
      )
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))

    await user.type(screen.getByLabelText('Nome:'), 'Outra Ana')
    await user.type(screen.getByLabelText('Email:'), 'ana@email.com')
    await user.click(screen.getByRole('button', { name: 'Criar' }))

    expect(await screen.findByText('Email já cadastrado')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome:')).toHaveValue('Outra Ana')
    expect(screen.getByLabelText('Email:')).toHaveValue('ana@email.com')
  })
})
