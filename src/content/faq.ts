export interface FaqItem {
  question: string
  answer: string
}

export const DEFAULT_FAQ: FaqItem[] = [
  {
    question: 'O que é o repositório Pensamento Computacional nas Escolas?',
    answer:
      'É um catálogo de recursos educacionais abertos criado pelo projeto de extensão da Universidade Federal do Ceará, vinculado ao Instituto UFC Virtual. Reunimos atividades, planos de aula e materiais de apoio para que professores da educação básica trabalhem pensamento computacional e mídias digitais com suas turmas.',
  },
  {
    question: 'Os recursos são gratuitos? Posso adaptá-los?',
    answer:
      'Sim. Todos os materiais são gratuitos e publicados sob a licença Creative Commons Atribuição-NãoComercial 4.0 (CC BY-NC 4.0). Você pode copiar, adaptar e compartilhar as atividades em contextos educacionais, desde que cite a autoria do projeto e não utilize os conteúdos para fins comerciais.',
  },
  {
    question: 'Qual a diferença entre atividades plugadas e desplugadas?',
    answer:
      'Atividades desplugadas trabalham conceitos como algoritmos, padrões e abstração sem computador — com papel, cartas, jogos e movimento corporal — e são ideais para escolas sem laboratório. Atividades plugadas utilizam dispositivos e ferramentas digitais, como o Scratch, para que os estudantes programem, criem e experimentem.',
  },
  {
    question: 'Como usar os planos de aula em sala?',
    answer:
      'Cada atividade traz objetivos, habilidades da BNCC, duração estimada, materiais necessários e o passo a passo da aula. Baixe os arquivos de apoio, ajuste o tempo e os exemplos à realidade da sua turma e, se quiser, combine atividades desplugadas e plugadas em sequência para aprofundar os conceitos.',
  },
]
