export type CareSymbolQuestion = {
  type: 'wash' | 'bleach' | 'tumble' | 'dry' | 'iron' | 'dryclean'
  crossed?: boolean
  dots?: number
  bars?: number
  bleachLines?: boolean
  noHeat?: boolean
  noSteam?: boolean
  dryMode?: 'line' | 'drip' | 'flat' | 'shade' | 'no-dry' | 'no-wring'
}

type CareLabelQuestion = {
  id: string
  prompt: string
  choices: string[]
  answer: number
  explanation: string
  symbol: CareSymbolQuestion
}

export const careLabelQuestions: readonly CareLabelQuestion[] = [
  { id: 'wash-dots', prompt: 'What do the dots inside a wash tub tell you?', choices: ['The bleach type', 'The maximum wash temperature', 'How long to wash', 'The fabric color'], answer: 1, explanation: 'Dots in the wash tub indicate the maximum water temperature: more dots mean warmer water.', symbol: { type: 'wash', dots: 2 } },
  { id: 'bleach-lines', prompt: 'What does a triangle with two diagonal lines mean?', choices: ['Any bleach is fine', 'Use non-chlorine bleach only', 'Do not bleach', 'Dry clean only'], answer: 1, explanation: 'Two diagonal lines in the bleach triangle mean non-chlorine bleach only.', symbol: { type: 'bleach', bleachLines: true } },
  { id: 'tumble-crossed', prompt: 'What does a crossed square-and-circle symbol mean?', choices: ['Dry on high heat', 'Do not tumble dry', 'Dry flat', 'Use steam'], answer: 1, explanation: 'The square with a circle is the tumble-dry symbol. A cross over it means do not use a dryer.', symbol: { type: 'tumble', crossed: true } },
  { id: 'dry-flat', prompt: 'What does the square with a horizontal line mean?', choices: ['Line dry', 'Drip dry', 'Dry flat', 'Do not dry'], answer: 2, explanation: 'A horizontal line inside the square means dry flat.', symbol: { type: 'dry', dryMode: 'flat' } },
  { id: 'iron-dot', prompt: 'What does one dot inside an iron mean?', choices: ['Low iron heat', 'Medium iron heat', 'High iron heat', 'Do not iron'], answer: 0, explanation: 'One dot indicates the lowest iron-heat setting.', symbol: { type: 'iron', dots: 1 } },
  { id: 'gentle-bars', prompt: 'What do two bars under a wash tub mean?', choices: ['Use the gentle cycle', 'Double the detergent', 'Wash twice', 'Tumble dry twice'], answer: 0, explanation: 'Two bars below the wash tub signal a gentle cycle with reduced agitation.', symbol: { type: 'wash', dots: 1, bars: 2 } },
  { id: 'dryclean-circle', prompt: 'What does a plain circle on a care label indicate?', choices: ['Machine wash cold', 'Professional dry cleaning', 'No bleach', 'Air dry in shade'], answer: 1, explanation: 'A circle is a professional dry-cleaning instruction, not a home washing setting.', symbol: { type: 'dryclean' } },
]
