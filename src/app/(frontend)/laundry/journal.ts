export type JournalEntry = {
  id: string
  entryNumber: number
  source?: 'fab' | 'laundry'
  items: { name: string; tone: string }[]
  outcomes: { name: string; text: string }[]
  note: string
}

// Older device-local entries predate the explicit source field. Keep them readable.
export function journalSource(entry: JournalEntry): 'fab' | 'laundry' {
  if (entry.source) return entry.source
  return /saved from (fab|materials) lab/i.test(entry.note) || /^(chem-extra-|fab-|material-experiment-)/.test(entry.id) ? 'fab' : 'laundry'
}

export function needsCapacityConfirmation(itemCount: number) {
  return itemCount > 40
}
