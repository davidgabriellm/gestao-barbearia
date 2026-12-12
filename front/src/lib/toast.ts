import { Toast } from '@base-ui/react/toast'

export const toastPositions = ['top', 'bottom', 'left', 'right'] as const

export type ToastPosition = (typeof toastPositions)[number]
type ToastType = 'success' | 'error' | 'info'

export const toastManagers = {
  top: Toast.createToastManager(),
  bottom: Toast.createToastManager(),
  left: Toast.createToastManager(),
  right: Toast.createToastManager(),
}

export function showToast({
  type,
  text,
  position = 'top',
}: {
  type: ToastType
  text: string
  position?: ToastPosition
}) {
  return toastManagers[position].add({ type, title: text })
}
