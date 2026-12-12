import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { FiEdit2, FiPlus, FiScissors, FiTrash2, FiX } from 'react-icons/fi'
import { AlertDialog, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { ListSearch } from '@/components/ListSearch'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ConfirmActionDialogContent } from '@/components/ConfirmActionDialogContent'
import { PaginationControls } from '@/components/PaginationControls'
import { useAllItens } from '@/hooks/item/useAllItens'
import { useCreateServico } from '@/hooks/item/useCreateServico'
import { useInactiveItem } from '@/hooks/item/useInactiveItem'
import { useActiveItem } from '@/hooks/item/useActiveItem'
import { useUpdateItem } from '@/hooks/item/useUpdateItem'
import { useDeleteItem } from '@/hooks/item/useDeleteItem'
import type { ItemResponse } from '@/hooks/item/types'
import { showToast } from '@/lib/toast'
import { getApiErrorMessage } from '@/services/apiError'

const schema = z.object({
  nome: z.string().min(2, 'Informe o nome'),
  preco: z.string().min(1, 'Informe o preço'),
})
type FormData = z.infer<typeof schema>
const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
const parsePrice = (value: string) =>
  Number(value.replace(/[^\d,]/g, '').replace(/\./g, '').replace(',', '.'))

const formatMoneyInput = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 12)
  const cents = digits.padStart(3, '0')
  const integer = cents.slice(0, -2).replace(/^0+(?=\d)/, '') || '0'
  return `${integer},${cents.slice(-2)}`
}

export function Servicos() {
  const [modal, setModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [serviceToDelete, setServiceToDelete] = useState<Pick<ItemResponse, 'id' | 'nome'> | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(0)
  const { data, isLoading, error, refetch } = useAllItens({
    nome: appliedSearch || undefined,
    tipo: 'SERVICO',
    page,
    size: 10,
  })
  const items = data?.content ?? []
  const currentPage = data?.page ?? page
  const createMutation = useCreateServico()
  const inactiveMutation = useInactiveItem()
  const activeMutation = useActiveItem()
  const updateMutation = useUpdateItem()
  const deleteMutation = useDeleteItem()
  const form = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { nome: '', preco: '' } })
  const priceField = form.register('preco')
  const submit = (data: FormData) => {
    const payload = { nome: data.nome, preco: parsePrice(data.preco) }
    const options = {
      onSuccess: () => {
        form.reset()
        setModal(false)
        setEditingId(null)
        showToast({
          type: 'success',
          text: editingId ? 'Serviço atualizado com sucesso' : 'Serviço criado com sucesso',
          position: 'top',
        })
      },
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, payload: { ...payload, tipo: 'SERVICO', estoque: null } }, options)
    } else {
      createMutation.mutate(payload, options)
    }
  }

  const editService = (item: (typeof items)[number]) => {
    setEditingId(item.id)
    form.reset({ nome: item.nome, preco: String(item.preco).replace('.', ',') })
    setModal(true)
  }

  const confirmDelete = () => {
    if (!serviceToDelete || deleteMutation.isPending) return

    deleteMutation.mutate(serviceToDelete.id, {
      onSuccess: () => {
        setServiceToDelete(null)
        showToast({ type: 'success', text: 'Serviço excluído com sucesso', position: 'top' })
      },
    })
  }

  return (
    <AlertDialog
      open={serviceToDelete !== null}
      onOpenChange={(open, event) => {
        if (open) return
        if (deleteMutation.isPending) {
          event.cancel()
          return
        }
        setServiceToDelete(null)
      }}
    >
      <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold tracking-[0.12em] text-primary">GESTÃO</p>
          <h1 className="mt-2 mb-2 font-heading text-4xl font-bold tracking-tight">Serviços</h1>
          <p className="text-lg leading-7 text-muted-foreground">Gerencie os serviços oferecidos pela barbearia.</p>
        </div>
        <Button size="lg" className="h-12 rounded-xl px-5 text-lg" onClick={() => { setEditingId(null); form.reset(); setModal(true) }}><FiPlus /> Novo serviço</Button>
      </div>
      <ListSearch
        placeholder="Buscar serviço"
        value={searchInput}
        onChange={setSearchInput}
        onSearch={(term) => {
          setAppliedSearch(term)
          setPage(0)
        }}
      />
      <Card className="overflow-hidden rounded-2xl border bg-panel pt-0 shadow-sm">
        {(activeMutation.error || inactiveMutation.error) && (
          <p className="border-b px-6 py-3 text-base text-red-600">
            {getApiErrorMessage(
              activeMutation.error ?? inactiveMutation.error,
              'Não foi possível concluir a ação no serviço.',
            )}
          </p>
        )}
        <table className="w-full min-w-125 border-collapse text-xl [&_td]:text-xl [&_th]:text-base">
          <thead className="bg-muted/40"><tr><th className="px-6 py-5 text-left">SERVIÇO</th><th className="px-6 py-5 text-left">PREÇO</th><th className="px-6 py-5 text-left">STATUS</th><th className="px-6 py-5 text-left">AÇÕES</th></tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={4} className="text-center">Carregando serviços...</td></tr> : error ? <tr><td colSpan={4} className="text-center text-red-600"><div className="flex flex-col items-center gap-3"><span>Não foi possível carregar os serviços.</span><Button type="button" variant="outline" onClick={() => void refetch()}>Tentar novamente</Button></div></td></tr> : items.length === 0 ? <tr><td colSpan={4} className="text-center">Nenhum serviço encontrado.</td></tr> : items.map((item) => (
              <tr className="border-b transition-colors hover:bg-muted/25 last:border-0" key={item.id}>
                <td className="px-6 py-6 font-semibold text-foreground">{item.nome}</td>
                <td className="px-6 py-6 text-muted-foreground">{formatCurrency(Number(item.preco))}</td>
                <td className="px-6 py-6"><div className="flex items-center gap-2">
                  <Switch
                    checked={item.ativo}
                    aria-label={`${item.ativo ? 'Desativar' : 'Ativar'} serviço ${item.nome}`}
                    onCheckedChange={(checked) => checked ? activeMutation.mutate(item.id) : inactiveMutation.mutate(item.id)}
                    disabled={activeMutation.isPending || inactiveMutation.isPending}
                  />
                  <span className="text-lg text-muted-foreground">{item.ativo ? 'Ativo' : 'Inativo'}</span>
                </div></td>
                <td className="px-6 py-6"><div className="flex items-center gap-2">
                  <button type="button" title="Editar" aria-label="Editar serviço" onClick={() => editService(item)} className="rounded-lg border-0 bg-transparent p-2 text-muted-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-300"><FiEdit2 /></button>
                  <AlertDialogTrigger
                    type="button"
                    title="Excluir permanentemente"
                    aria-label="Excluir serviço permanentemente"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      deleteMutation.reset()
                      setServiceToDelete(item)
                    }}
                    className="rounded-lg border-0 bg-transparent p-2 text-muted-foreground transition-colors hover:bg-red-500/15 hover:text-red-300"
                  >
                    <FiTrash2 />
                  </AlertDialogTrigger>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        <PaginationControls
          page={currentPage}
          totalPages={data?.totalPages ?? 0}
          totalElements={data?.totalElements ?? 0}
          onPageChange={setPage}
        />
      </Card>
      <ConfirmActionDialogContent
        itemLabel="serviço"
        itemName={serviceToDelete?.nome}
        isPending={deleteMutation.isPending}
        error={deleteMutation.error}
        onConfirm={confirmDelete}
      />
      {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-5" onMouseDown={() => setModal(false)}>
        <div className="relative w-full max-w-xl rounded-2xl bg-background p-8 shadow-xl" onMouseDown={(event) => event.stopPropagation()}>
          <button className="absolute right-4 top-4 text-muted-foreground" onClick={() => setModal(false)}><FiX /></button>
          <div className="mb-6 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-lg bg-amber-50 text-amber-600"><FiScissors /></div><div><h2 className="font-heading text-3xl font-bold">{editingId ? 'Editar serviço' : 'Novo serviço'}</h2><p className="text-md text-muted-foreground">Cadastre um serviço para sua agenda.</p></div></div>
          <form className="grid gap-2" onSubmit={form.handleSubmit(submit)}>
            <Label className="text-lg" htmlFor="service-name">Nome do serviço</Label><Input id="service-name" className="h-12 text-lg" placeholder="Ex.: Corte degradê" {...form.register('nome')} />{form.formState.errors.nome && <small className="text-red-500">{form.formState.errors.nome.message}</small>}
            <Label className="text-lg" htmlFor="service-price">Preço</Label><Input id="service-price" className="h-12 text-lg" placeholder="35,00" inputMode="decimal" {...priceField} onChange={(event) => { event.target.value = formatMoneyInput(event.target.value); priceField.onChange(event) }} />{form.formState.errors.preco && <small className="text-red-500">{form.formState.errors.preco.message}</small>}
            <Button type="submit" size="lg" className="mt-3 h-12 rounded-xl text-lg" disabled={createMutation.isPending || updateMutation.isPending}><FiPlus /> {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Adicionar serviço'}</Button>
          </form>
        </div>
      </div>}
    </AlertDialog>
  )
}
