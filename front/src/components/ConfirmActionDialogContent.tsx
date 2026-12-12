import { useRef } from 'react'
import { FiHelpCircle, FiX } from 'react-icons/fi'
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { getApiErrorMessage } from '@/services/apiError'

type ConfirmActionDialogContentProps = {
  itemLabel: 'produto' | 'serviço' | 'cliente' | 'pedido'
  itemName?: string
  isPending: boolean
  error: Error | null
  onConfirm: () => void
}

export function ConfirmActionDialogContent({
  itemLabel,
  itemName,
  isPending,
  error,
  onConfirm,
}: ConfirmActionDialogContentProps) {
  const cancelButton = useRef<HTMLButtonElement>(null)
  const isCancellation = itemLabel === 'pedido'
  const action = isCancellation ? 'cancelar' : 'excluir'
  const pluralLabel = itemLabel[0].toUpperCase() + itemLabel.slice(1) + 's'

  return (
    <AlertDialogContent
      initialFocus={cancelButton}
      className="w-[calc(100%-2rem)] justify-items-center gap-4 rounded-2xl p-6 text-center shadow-xl data-[size=default]:max-w-md sm:p-8 data-[size=default]:sm:max-w-md"
    >
      <AlertDialogCancel
        aria-label={isCancellation ? 'Fechar confirmação de cancelamento' : 'Fechar confirmação de exclusão'}
        variant="ghost"
        size="icon-lg"
        disabled={isPending}
        className="absolute top-3 right-3 text-muted-foreground"
      >
        <FiX aria-hidden="true" />
      </AlertDialogCancel>
      <FiHelpCircle aria-hidden="true" className="size-14 text-sky-600 dark:text-sky-300" />
      <AlertDialogTitle className="text-xl font-semibold">
        {`Você deseja realmente ${action} esse ${itemLabel}?`}
      </AlertDialogTitle>
      <AlertDialogDescription className="text-sm">
        <strong className="block break-words text-foreground">{itemName}</strong>
        {isCancellation
          ? 'O cancelamento preserva o histórico e não poderá ser desfeito pelo fluxo normal.'
          : `A exclusão é permanente. ${pluralLabel} com histórico devem ser inativados.`}
      </AlertDialogDescription>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {getApiErrorMessage(error, `Não foi possível ${action} o ${itemLabel}.`)}
        </p>
      )}
      <div className="mt-1 flex justify-center gap-3">
        <AlertDialogAction
          type="button"
          variant="destructive"
          size="lg"
          disabled={isPending}
          onClick={onConfirm}
          className="h-10 min-w-20 text-sm"
        >
          {isPending ? (isCancellation ? 'Cancelando...' : 'Excluindo...') : 'Sim'}
        </AlertDialogAction>
        <AlertDialogCancel
          ref={cancelButton}
          size="lg"
          disabled={isPending}
          className="h-10 min-w-20 text-sm"
        >
          Não
        </AlertDialogCancel>
      </div>
    </AlertDialogContent>
  )
}
