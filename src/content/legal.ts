export type LegalDocumentId = 'termos' | 'privacidade' | 'contato'

export interface LegalDocument {
  id: LegalDocumentId
  title: string
  updatedAt: string
  sections: { heading: string; paragraphs: string[] }[]
}

export const legalDocuments: Record<LegalDocumentId, LegalDocument> = {
  termos: {
    id: 'termos',
    title: 'Termos de Uso',
    updatedAt: '10 de março de 2026',
    sections: [
      {
        heading: '1. Sobre o catálogo',
        paragraphs: [
          'O Catálogo de Recursos é mantido pelo Projeto de Extensão "Pensamento Computacional e Mídias Digitais nas Escolas", vinculado ao Instituto UFC Virtual da Universidade Federal do Ceará.',
          'O acesso público ao catálogo é gratuito e não exige cadastro. A área interna é restrita à orientadora e aos bolsistas do projeto.',
        ],
      },
      {
        heading: '2. Uso dos conteúdos',
        paragraphs: [
          'As atividades são disponibilizadas sob a licença Creative Commons Atribuição-NãoComercial 4.0 (CC BY-NC 4.0). Você pode copiar, adaptar e compartilhar os materiais em contextos educacionais, desde que cite a autoria e não utilize para fins comerciais.',
        ],
      },
      {
        heading: '3. Responsabilidades',
        paragraphs: [
          'Os materiais passam por revisão da coordenação antes da publicação. Ainda assim, recomendamos que cada professor avalie a adequação das atividades à realidade de sua turma.',
        ],
      },
    ],
  },
  privacidade: {
    id: 'privacidade',
    title: 'Política de Privacidade',
    updatedAt: '10 de março de 2026',
    sections: [
      {
        heading: 'Dados coletados',
        paragraphs: [
          'Visitantes do catálogo público não precisam fornecer dados pessoais. Para membros da equipe, armazenamos nome, e-mail institucional, foto de perfil (opcional) e o histórico de ações realizadas nas atividades.',
        ],
      },
      {
        heading: 'Finalidade',
        paragraphs: [
          'Os dados são utilizados exclusivamente para autenticação, controle de permissões e registro de autoria das atividades, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
        ],
      },
      {
        heading: 'Seus direitos',
        paragraphs: [
          'Você pode solicitar a correção ou a exclusão dos seus dados a qualquer momento pelo contato da equipe.',
        ],
      },
    ],
  },
  contato: {
    id: 'contato',
    title: 'Contato da equipe',
    updatedAt: '10 de março de 2026',
    sections: [
      {
        heading: 'Coordenação',
        paragraphs: ['Profa. Mara Franklin Bonates', 'mara.bonates@virtual.ufc.br'],
      },
      {
        heading: 'Endereço',
        paragraphs: [
          'Instituto UFC Virtual — Campus do Pici, Bloco 901',
          'Av. Humberto Monte, s/n — Fortaleza, CE, 60440-554',
        ],
      },
      {
        heading: 'Atendimento',
        paragraphs: ['Respondemos em até 5 dias úteis, de segunda a sexta-feira.'],
      },
    ],
  },
}
