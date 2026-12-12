import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Toaster } from '@/components/ui/toast'
import { showToast } from '@/lib/toast'

it('exibe os tons e ícones dos três tipos nas posições informadas', () => {
  const notifications = [
    { type: 'success', text: 'Sucesso', position: 'top', color: 'emerald-950' },
    { type: 'error', text: 'Erro', position: 'bottom', color: 'red-950' },
    { type: 'info', text: 'Informação à esquerda', position: 'left', color: 'sky-100' },
    { type: 'info', text: 'Informação à direita', position: 'right', color: 'sky-100' },
  ] as const

  render(<Toaster />)

  act(() => {
    for (const { type, text, position } of notifications) {
      showToast({ type, text, position })
    }
  })

  for (const { type, text, position, color } of notifications) {
    const toast = screen.getByText(text).closest('[data-slot="toast"]')
    expect(toast).toHaveAttribute('data-type', type)
    expect(toast).toHaveClass(`data-[type=${type}]:bg-${color}`)
    expect(toast?.querySelector('[data-slot="toast-icon"] svg')).toBeInTheDocument()
    expect(toast?.closest('[data-slot="toast-viewport"]')).toHaveAttribute('data-position', position)
  }
})

it('pausa a contagem no hover e retoma pelo tempo restante', () => {
  vi.useFakeTimers()
  try {
    render(<Toaster />)
    act(() => { showToast({ type: 'success', text: 'Produto excluído com sucesso' }) })

    const title = screen.getByText('Produto excluído com sucesso')
    const toast = title.closest('[data-slot="toast"]')
    const viewport = title.closest('[data-slot="toast-viewport"]')
    const progress = toast?.querySelector('[data-slot="toast-progress"]')
    expect(progress).toHaveStyle({ animationDuration: '4000ms' })

    act(() => { vi.advanceTimersByTime(3000) })
    fireEvent.mouseEnter(title)
    expect(viewport).toHaveAttribute('data-expanded')
    act(() => { vi.advanceTimersByTime(9000) })
    expect(title).toBeInTheDocument()

    fireEvent.mouseLeave(title)
    expect(viewport).not.toHaveAttribute('data-expanded')
    act(() => { vi.advanceTimersByTime(999) })
    expect(title).toBeInTheDocument()
    act(() => { vi.advanceTimersByTime(1) })
    expect(title).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})
