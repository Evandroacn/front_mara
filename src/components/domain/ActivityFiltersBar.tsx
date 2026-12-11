import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import Button from '@/components/ui/Button'
import FilterChip from '@/components/ui/FilterChip'
import SelectInput, { type SelectOption } from '@/components/ui/SelectInput'
import type { ActivityType, SchoolLevel } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface ActivityFiltersState {
  types: ActivityType[]
  schoolLevels: SchoolLevel[]
  subjects: string[]
  pillars: string[]
  durationMinutes: number[]
  sequences: string[]
  bnccCodes: string[]
}

export const EMPTY_ACTIVITY_FILTERS: ActivityFiltersState = {
  types: [],
  schoolLevels: [],
  subjects: [],
  pillars: [],
  durationMinutes: [],
  sequences: [],
  bnccCodes: [],
}

const MODALITIES: ActivityType[] = ['Desplugada', 'Plugada']

const DURATIONS: { value: number; label: string }[] = [
  { value: 50, label: '1 aula (50 min)' },
  { value: 100, label: '2 aulas (100 min)' },
]

const QUICK_SCHOOL_LEVELS: SchoolLevel[] = ['Educação Infantil', 'Ensino Médio']

const SUBJECT_OPTIONS: SelectOption[] = [
  { value: '', label: 'Todas as matérias' },
  { value: 'Matemática', label: 'Matemática' },
  { value: 'Português', label: 'Português' },
  { value: 'Ciências', label: 'Ciências' },
  { value: 'História', label: 'História' },
  { value: 'Geografia', label: 'Geografia' },
  { value: 'Artes', label: 'Artes' },
  { value: 'Computação', label: 'Computação' },
  { value: 'Interdisciplinar', label: 'Interdisciplinar' },
]

const PILLAR_OPTIONS: SelectOption[] = [
  { value: '', label: 'Todos os pilares' },
  { value: 'Decomposição', label: 'Decomposição' },
  { value: 'Abstração', label: 'Abstração' },
  { value: 'Reconhecimento', label: 'Reconhecimento de Padrões' },
  { value: 'Algoritmos', label: 'Algoritmos' },
]

export function countAdvancedFilters(f: ActivityFiltersState): number {
  return f.subjects.length + f.pillars.length
}

export function hasAnyActivityFilter(f: ActivityFiltersState, search = ''): boolean {
  return (
    Boolean(search.trim()) ||
    f.types.length > 0 ||
    f.schoolLevels.length > 0 ||
    f.durationMinutes.length > 0 ||
    countAdvancedFilters(f) > 0
  )
}

function toggleItem<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export interface ActivityFiltersBarProps {
  value: ActivityFiltersState
  onChange: (next: ActivityFiltersState) => void
  hasSearch?: boolean
  onClearAll: () => void
}

export default function ActivityFiltersBar({
  value,
  onChange,
  hasSearch = false,
  onClearAll,
}: ActivityFiltersBarProps) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const advancedCount = countAdvancedFilters(value)
  const anyActive = hasAnyActivityFilter(value, hasSearch ? 'x' : '')

  const selectedSubject = value.subjects[0] ?? ''
  const selectedPillar = value.pillars[0] ?? ''

  const activeSelectTags = useMemo(() => {
    const tags: { id: string; label: string; remove: () => void }[] = []

    if (selectedSubject) {
      tags.push({
        id: `sub-${selectedSubject}`,
        label: `Matéria: ${selectedSubject}`,
        remove: () => onChange({ ...value, subjects: [] }),
      })
    }
    if (selectedPillar) {
      tags.push({
        id: `pil-${selectedPillar}`,
        label: `Pilar: ${selectedPillar}`,
        remove: () => onChange({ ...value, pillars: [] }),
      })
    }
    return tags
  }, [selectedSubject, selectedPillar, value, onChange])

  return (
    <div className="flex flex-col gap-3">
      {/* Barra principal em uma linha no desktop */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 body-small font-semibold text-neutral-800">Filtro rápido:</span>

        {MODALITIES.map((modality) => (
          <FilterChip
            key={modality}
            label={modality}
            selected={value.types.includes(modality)}
            onToggle={() => onChange({ ...value, types: toggleItem(value.types, modality) })}
          />
        ))}

        <span aria-hidden className="mx-0.5 hidden h-5 w-px bg-neutral-300 sm:block" />

        {DURATIONS.map((duration) => (
          <FilterChip
            key={duration.value}
            label={duration.label}
            selected={value.durationMinutes.includes(duration.value)}
            onToggle={() =>
              onChange({ ...value, durationMinutes: toggleItem(value.durationMinutes, duration.value) })
            }
          />
        ))}

        <span aria-hidden className="mx-0.5 hidden h-5 w-px bg-neutral-300 sm:block" />

        {QUICK_SCHOOL_LEVELS.map((level) => (
          <FilterChip
            key={level}
            label={level}
            selected={value.schoolLevels.includes(level)}
            onToggle={() => onChange({ ...value, schoolLevels: toggleItem(value.schoolLevels, level) })}
          />
        ))}

        {/* Botão + Dropdown com Selects */}
        <div ref={dropdownRef} className="relative ml-auto">
          <Button
            size="sm"
            variant="outline"
            aria-expanded={open}
            leftIcon={<SlidersHorizontal strokeWidth={ICON_STROKE} />}
            rightIcon={
              <ChevronDown
                strokeWidth={ICON_STROKE}
                className={cn('transition-transform duration-150', open && 'rotate-180')}
              />
            }
            onClick={() => setOpen((prev) => !prev)}
            className={cn((open || advancedCount > 0) && 'bg-primary-100/50')}
          >
            {advancedCount > 0 ? `Filtros (${advancedCount})` : 'Filtros'}
          </Button>

          {open && (
            <div className="absolute right-0 z-30 mt-2 w-[min(92vw,340px)] rounded-[14px] border border-neutral-200 bg-white p-4 shadow-overlay">
              <div className="flex flex-col gap-4">
                <SelectInput
                  label="Matéria"
                  placeholder="Todas as matérias"
                  options={SUBJECT_OPTIONS}
                  value={selectedSubject}
                  onChange={(val) => onChange({ ...value, subjects: val ? [val] : [] })}
                />

                <SelectInput
                  label="Pilares do Pensamento Computacional"
                  placeholder="Todos os pilares"
                  options={PILLAR_OPTIONS}
                  value={selectedPillar}
                  onChange={(val) => onChange({ ...value, pillars: val ? [val] : [] })}
                />

                {advancedCount > 0 && (
                  <div className="flex justify-end border-t border-neutral-200 pt-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onChange({ ...value, subjects: [], pillars: [] })}
                    >
                      Limpar seleção
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tags selecionadas no dropdown + Limpar tudo */}
      {(activeSelectTags.length > 0 || anyActive) && (
        <div className="flex flex-wrap items-center gap-2">
          {activeSelectTags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-100/80 px-3 py-1 text-caption font-medium text-primary-800"
            >
              <span>{tag.label}</span>
              <button
                type="button"
                aria-label={`Remover filtro ${tag.label}`}
                onClick={tag.remove}
                className="flex size-4 cursor-pointer items-center justify-center rounded-full text-primary-700 transition-colors hover:bg-primary-600/12"
              >
                <X strokeWidth={2} className="size-3" />
              </button>
            </span>
          ))}

          {anyActive && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<RotateCcw strokeWidth={ICON_STROKE} />}
              onClick={onClearAll}
              className="h-7 px-2 text-caption"
            >
              Limpar filtros
            </Button>
          )}
        </div>
      )}
    </div>
  )
}