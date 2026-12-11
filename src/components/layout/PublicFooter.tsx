import { useState } from 'react'
import LegalModal from './LegalModal'
import type { LegalDocumentId } from '@/content/legal'
import { cn } from '@/lib/cn'

const LEGAL_LINKS: { id: LegalDocumentId; label: string }[] = [
  { id: 'termos', label: 'Termos de Uso' },
  { id: 'privacidade', label: 'Política de Privacidade' },
  { id: 'contato', label: 'Contato da equipe' },
]

function ColumnTitle({ children }: { children: string }) {
  return <h2 className="text-caption font-bold tracking-[1.6px] text-footer-accent">{children}</h2>
}

export default function PublicFooter({ className }: { className?: string }) {
  const [doc, setDoc] = useState<LegalDocumentId | null>(null)

  return (
    <footer className={cn('bg-primary-900 text-white', className)}>
      <div className="mx-auto max-w-[1200px] px-6 pt-12 pb-8 sm:px-10 sm:pt-14">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-12">
          {/* Coluna 1 — Projeto e logos oficiais */}
          <div className="flex flex-col gap-4">
            <p className="subtitle-h3">Pensamento Computacional nas Escolas</p>
            <p className="max-w-[340px] body-small text-white/70">
              Projeto de extensão da Universidade Federal do Ceará. Recursos educacionais abertos para professores da
              educação básica.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-4">
              <img
                src={`${import.meta.env.BASE_URL}assets/UFC_Virtual.png`}
                alt="Instituto UFC Virtual"
                className="h-10 w-auto object-contain brightness-0 invert opacity-90"
              />
              <span aria-hidden className="hidden h-8 w-px bg-white/15 sm:block" />
              <img
                src={`${import.meta.env.BASE_URL}assets/smdlogo.png`}
                alt="Sistemas e Mídias Digitais"
                className="h-10 w-auto object-contain brightness-0 invert opacity-90"
              />
            </div>
          </div>

          {/* Coluna 2 — Legal */}
          <nav aria-label="Legal" className="flex flex-col gap-4">
            <ColumnTitle>LEGAL</ColumnTitle>
            <ul className="flex flex-col gap-3">
              {LEGAL_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => setDoc(link.id)}
                    className="cursor-pointer rounded-[4px] body-small text-white/85 underline-offset-4 outline-none transition-colors hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-footer-accent"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Coluna 3 — Créditos da disciplina */}
          <div className="flex flex-col gap-4">
            <ColumnTitle>CRÉDITOS</ColumnTitle>
            <p className="max-w-[300px] body-small text-white/85">
              Trabalho feito para a disciplina de Engenharia de Software pelos alunos André Felipe, Edwiges Rocha,
              Evandro Alves e Leandro de Araújo.
            </p>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="text-caption text-white/50">
            © 2026 Universidade Federal do Ceará · UFC Virtual. Todos os direitos reservados.
          </p>
        </div>
      </div>
      <LegalModal documentId={doc} onClose={() => setDoc(null)} />
    </footer>
  )
}