import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { Toaster } from '@/components/ui/toast'
import { Produtos } from '@/pages/Produtos'
import { Servicos } from '@/pages/Servicos'
import { server } from '../mocks/server'
import { renderWithProviders } from '../utils'

const ITEMS_URL = 'http://localhost:8080/api/v1/itens'

const pageResponse = (page: number, totalPages = 2) => ({
  content: [],
  page,
  size: 10,
  totalElements: totalPages * 10,
  totalPages,
  first: page === 0,
  last: page === totalPages - 1,
})

describe('listagens de serviços e produtos', () => {
  it('busca produtos apenas no envio, preserva o termo entre páginas e limpa o filtro', async () => {
    const user = userEvent.setup()
    const requests: URL[] = []
    server.use(
      http.get(ITEMS_URL, ({ request }) => {
        const url = new URL(request.url)
        requests.push(url)
        return HttpResponse.json(pageResponse(Number(url.searchParams.get('page'))))
      }),
    )
    renderWithProviders(<Produtos />)

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('Buscar produto'), 'Pomada')
    expect(requests).toHaveLength(2)
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await waitFor(() => {
      expect(requests.at(-1)?.searchParams.get('nome')).toBe('Pomada')
      expect(requests.at(-1)?.searchParams.get('page')).toBe('0')
    })
    expect(requests.at(-1)?.searchParams.get('tipo')).toBe('PRODUTO')
    expect(requests.at(-1)?.searchParams.get('size')).toBe('10')
    expect(screen.getByPlaceholderText('Buscar produto')).toHaveValue('Pomada')

    await user.click(screen.getByRole('button', { name: 'Próxima' }))
    await waitFor(() => {
      expect(requests.at(-1)?.searchParams.get('nome')).toBe('Pomada')
      expect(requests.at(-1)?.searchParams.get('page')).toBe('1')
    })

    await user.clear(screen.getByPlaceholderText('Buscar produto'))
    expect(requests.at(-1)?.searchParams.get('nome')).toBe('Pomada')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await waitFor(() => {
      expect(requests.at(-1)?.searchParams.has('nome')).toBe(false)
      expect(requests.at(-1)?.searchParams.get('page')).toBe('0')
    })
  })

  it('busca serviços com Enter sem consultar a cada caractere', async () => {
    const user = userEvent.setup()
    const requests: URL[] = []
    server.use(http.get(ITEMS_URL, ({ request }) => {
      const url = new URL(request.url)
      requests.push(url)
      return HttpResponse.json(pageResponse(Number(url.searchParams.get('page'))))
    }))
    renderWithProviders(<Servicos />)

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText('Buscar serviço'), 'Corte')
    expect(requests).toHaveLength(1)
    await user.keyboard('{Enter}')
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests.at(-1)?.searchParams.get('nome')).toBe('Corte')
    expect(requests.at(-1)?.searchParams.get('tipo')).toBe('SERVICO')
    expect(requests.at(-1)?.searchParams.get('page')).toBe('0')
    await user.click(screen.getByRole('button', { name: 'Próxima' }))
    await waitFor(() => expect(requests.at(-1)?.searchParams.get('page')).toBe('1'))
    expect(requests.at(-1)?.searchParams.get('nome')).toBe('Corte')
  })

  it('exibe erro e permite tentar novamente ao carregar serviços', async () => {
    let attempts = 0
    let requestedType: string | null = null
    server.use(
      http.get(ITEMS_URL, ({ request }) => {
        attempts += 1
        requestedType = new URL(request.url).searchParams.get('tipo')
        if (attempts === 1) {
          return HttpResponse.json({ message: 'Falha temporária' }, { status: 503 })
        }
        return HttpResponse.json(pageResponse(0, 0))
      }),
    )
    renderWithProviders(<Servicos />)

    expect(await screen.findByText('Não foi possível carregar os serviços.')).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Nenhum serviço encontrado.')).toBeInTheDocument()
    expect(attempts).toBe(2)
    expect(requestedType).toBe('SERVICO')
  })

  it('cria serviço no endpoint próprio sem enviar estoque', async () => {
    const user = userEvent.setup()
    let requestUrl: string | undefined
    let payload: unknown
    server.use(
      http.get(ITEMS_URL, () => HttpResponse.json(pageResponse(0, 0))),
      http.post(`${ITEMS_URL}/servicos`, async ({ request }) => {
        requestUrl = request.url
        payload = await request.json()
        return HttpResponse.json({
          id: 'servico-1',
          nome: 'Corte',
          tipo: 'SERVICO',
          preco: 30,
          estoque: null,
          ativo: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        }, { status: 201 })
      }),
    )
    renderWithProviders(<Toaster><Servicos /></Toaster>)

    expect(await screen.findByText('Nenhum serviço encontrado.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Novo serviço' }))
    await user.type(screen.getByLabelText('Nome do serviço'), 'Corte')
    await user.type(screen.getByLabelText('Preço'), '3000')
    await user.click(screen.getByRole('button', { name: 'Adicionar serviço' }))

    await waitFor(() => expect(payload).toEqual({ nome: 'Corte', preco: 30 }))
    expect(requestUrl).toBe(`${ITEMS_URL}/servicos`)
    const toast = (await screen.findByText('Serviço criado com sucesso')).closest('[data-slot="toast"]')
    expect(toast).toHaveAttribute('data-type', 'success')
    expect(toast?.closest('[data-slot="toast-viewport"]')).toHaveAttribute('data-position', 'top')
    expect(screen.queryByLabelText('Nome do serviço')).not.toBeInTheDocument()
  })

  it('exibe um toast de sucesso ao salvar alterações de um serviço', async () => {
    const user = userEvent.setup()
    const service = { id: 'servico-1', nome: 'Corte', tipo: 'SERVICO', preco: 30, estoque: null, ativo: true }
    let payload: unknown
    server.use(
      http.get(ITEMS_URL, () => HttpResponse.json({ ...pageResponse(0, 1), totalElements: 1, content: [service] })),
      http.put(`${ITEMS_URL}/${service.id}`, async ({ request }) => {
        payload = await request.json()
        return HttpResponse.json({ ...service, nome: 'Corte infantil' })
      }),
    )
    renderWithProviders(<Toaster><Servicos /></Toaster>)

    await user.click(await screen.findByRole('button', { name: 'Editar serviço' }))
    await user.type(screen.getByLabelText('Nome do serviço'), ' infantil')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    const toast = (await screen.findByText('Serviço atualizado com sucesso')).closest('[data-slot="toast"]')
    expect(toast).toHaveAttribute('data-type', 'success')
    expect(payload).toEqual({ nome: 'Corte infantil', preco: 30, tipo: 'SERVICO', estoque: null })
    expect(screen.queryByLabelText('Nome do serviço')).not.toBeInTheDocument()
  })

  it('cria produto com estoque inicial, valida estoque negativo e apresenta lista vazia', async () => {
    const user = userEvent.setup()
    let payload: unknown
    server.use(
      http.get(ITEMS_URL, () => HttpResponse.json(pageResponse(0, 0))),
      http.post(`${ITEMS_URL}/produtos`, async ({ request }) => {
        payload = await request.json()
        return HttpResponse.json({
          id: 'produto-1',
          nome: 'Pomada',
          tipo: 'PRODUTO',
          preco: 35,
          estoque: 5,
          ativo: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        }, { status: 201 })
      }),
    )
    renderWithProviders(<Toaster><Produtos /></Toaster>)

    expect(await screen.findByText('Nenhum produto encontrado.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Novo produto' }))
    await user.type(screen.getByLabelText('Nome do produto'), 'Pomada')
    await user.type(screen.getByLabelText('Preço'), '3500')
    await user.clear(screen.getByLabelText('Estoque inicial'))
    await user.type(screen.getByLabelText('Estoque inicial'), '-1')
    await user.click(screen.getByRole('button', { name: 'Adicionar produto' }))

    expect(await screen.findByText('Informe um estoque válido')).toBeInTheDocument()
    expect(payload).toBeUndefined()
    expect(screen.queryByText('Produto criado com sucesso')).not.toBeInTheDocument()

    await user.clear(screen.getByLabelText('Estoque inicial'))
    await user.type(screen.getByLabelText('Estoque inicial'), '5')
    await user.click(screen.getByRole('button', { name: 'Adicionar produto' }))

    await waitFor(() => expect(payload).toEqual({ nome: 'Pomada', preco: 35, estoque: 5 }))
    const toastTitle = await screen.findByText('Produto criado com sucesso')
    const toast = toastTitle.closest('[data-slot="toast"]')
    expect(toast).toHaveAttribute('data-type', 'success')
    expect(toast?.closest('[data-slot="toast-viewport"]')).toHaveAttribute('data-position', 'top')
    expect(toast?.querySelector('[data-slot="toast-icon"] svg')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByLabelText('Nome do produto')).not.toBeInTheDocument())
  })

  it.each([
    { label: 'produto', capitalizedLabel: 'Produto', Page: Produtos, tipo: 'PRODUTO', nome: 'Pomada', estoque: 5 },
    { label: 'serviço', capitalizedLabel: 'Serviço', Page: Servicos, tipo: 'SERVICO', nome: 'Corte', estoque: null },
  ])('confirma a exclusão de $label e exibe o toast somente após sucesso', async ({ label, capitalizedLabel, Page, tipo, nome, estoque }) => {
    const user = userEvent.setup()
    const item = { id: 'item-1', nome, tipo, preco: 35, estoque, ativo: true }
    const failureMessage = `Não foi possível excluir ${nome}.`
    const successMessage = `${capitalizedLabel} excluído com sucesso`
    let attempts = 0
    let deleted = false
    server.use(
      http.get(ITEMS_URL, () => HttpResponse.json({
        ...pageResponse(0, deleted ? 0 : 1),
        totalElements: deleted ? 0 : 1,
        content: deleted ? [] : [item],
      })),
      http.delete(`${ITEMS_URL}/${item.id}`, () => {
        attempts += 1
        if (attempts === 1) {
          return HttpResponse.json({ message: failureMessage }, { status: 409 })
        }
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithProviders(<Toaster><Page /></Toaster>)

    const deleteButton = await screen.findByRole('button', { name: `Excluir ${label} permanentemente` })
    const openConfirmation = async () => {
      await user.click(deleteButton)
      return within(await screen.findByRole('alertdialog', { name: `Você deseja realmente excluir esse ${label}?` }))
    }

    const cancelDialog = await openConfirmation()
    expect(cancelDialog.getByText(nome)).toBeVisible()
    await user.click(cancelDialog.getByRole('button', { name: 'Não' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    const closeDialog = await openConfirmation()
    await user.click(closeDialog.getByRole('button', { name: 'Fechar confirmação de exclusão' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(attempts).toBe(0)

    const confirmDialog = await openConfirmation()
    await user.click(confirmDialog.getByRole('button', { name: 'Sim' }))
    expect(await confirmDialog.findByRole('alert')).toHaveTextContent(failureMessage)
    expect(screen.queryByText(successMessage)).not.toBeInTheDocument()

    await user.click(confirmDialog.getByRole('button', { name: 'Sim' }))
    const toast = (await screen.findByText(successMessage)).closest('[data-slot="toast"]')
    expect(toast).toHaveAttribute('data-type', 'success')
    expect(toast?.closest('[data-slot="toast-viewport"]')).toHaveAttribute('data-position', 'top')
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(await screen.findByText(`Nenhum ${label} encontrado.`)).toBeInTheDocument()
    expect(attempts).toBe(2)
  })
})
