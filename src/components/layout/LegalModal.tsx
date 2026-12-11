import Modal from '@/components/overlays/Modal'
import Button from '@/components/ui/Button'
import { legalDocuments, type LegalDocumentId } from '@/content/legal'

export interface LegalModalProps {
  documentId: LegalDocumentId | null
  onClose: () => void
}

/** Modal informativo somente leitura com os documentos do rodapé. */
export default function LegalModal({ documentId, onClose }: LegalModalProps) {
  const doc = documentId ? legalDocuments[documentId] : null

  return (
    <Modal
      open={Boolean(doc)}
      onClose={onClose}
      size="lg"
      title={doc?.title}
      description={doc?.updatedAt ? `Atualizado em ${doc.updatedAt}` : undefined}
      footer={<Button onClick={onClose}>Entendi</Button>}
    >
      {doc && (
        <div className="flex flex-col gap-6 pb-2">
          {doc.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-2">
              <h3 className="subtitle-h3 text-primary-600">{section.heading}</h3>
              {section.paragraphs.map((p) => (
                <p key={p} className="body-medium text-on-surface-variant">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}