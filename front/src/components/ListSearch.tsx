import { FiSearch } from 'react-icons/fi'

type ListSearchProps = {
  placeholder: string
  value: string
  onChange: (value: string) => void
  onSearch: (term: string) => void
}

export function ListSearch({ placeholder, value, onChange, onSearch }: ListSearchProps) {
  return (
    <form
      role="search"
      className="mb-4 flex h-9 w-full max-w-sm items-center rounded-xl border border-white/15 bg-transparent text-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch(value.trim())
      }}
    >
      <button
        type="submit"
        aria-label="Buscar"
        title="Buscar"
        className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-primary focus-visible:outline-primary"
      >
        <FiSearch aria-hidden="true" className="size-4" />
      </button>
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent pr-3 outline-none placeholder:text-muted-foreground"
      />
    </form>
  )
}
