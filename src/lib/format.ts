// Formatadores pt-BR usados pelos componentes de domínio.

const pad = (n: number) => String(n).padStart(2, '0')

/** "02/11 às 13h04" */
export function formatDayMonthTime(iso: string | Date): string {
  const d = new Date(iso)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} às ${pad(d.getHours())}h${pad(d.getMinutes())}`
}

/** "02/11/2025 às 13h04" */
export function formatFullDateTime(iso: string | Date): string {
  const d = new Date(iso)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} às ${pad(d.getHours())}h${pad(d.getMinutes())}`
}

/** Dias inteiros decorridos desde a data. */
export function daysSince(iso: string | Date, now: Date = new Date()): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000))
}

/** "Hoje", "Há 1 dia", "Há 2 dias" — com singular/plural corretos. */
export function formatDaysAgo(iso: string | Date, now?: Date): string {
  const days = daysSince(iso, now)
  if (days === 0) return 'Hoje'
  return `Há ${days} ${days === 1 ? 'dia' : 'dias'}`
}

/** "2,4 MB", "830 KB", "12 B" */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  const digits = value >= 100 || unit === 0 ? 0 : 1
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${units[unit]}`
}

export function fileExtension(name: string): string {
  const index = name.lastIndexOf('.')
  return index >= 0 ? name.slice(index + 1).toLowerCase() : ''
}
