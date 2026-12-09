// Utilitários de simulação de rede para os services mockados.
// Ao integrar com o backend real, substitua `mockRequest` por chamadas `fetch` às rotas indicadas nos JSDoc.

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

/** Aguarda um intervalo aleatório para simular latência de rede. */
export function delay(min = 250, max = 650): Promise<void> {
  const ms = Math.round(min + Math.random() * (max - min))
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Executa a função após um delay simulado e devolve uma cópia profunda do resultado. */
export async function mockRequest<T>(fn: () => T, latency?: [number, number]): Promise<T> {
  await delay(...(latency ?? [250, 650]))
  const result = fn()
  return result === undefined ? result : structuredClone(result)
}

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString()
}
