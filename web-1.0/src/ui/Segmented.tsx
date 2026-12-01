interface Props<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange(value: T): void
}

export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:text-text aria-pressed:bg-text aria-pressed:text-bg max-md:min-h-11 max-[359px]:px-2"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
