export type ColorLaundryItem = { id: string; name: string; color: string; fabric: string }
export type ColorWashResult = { messages: string[]; variations: Record<number, string> }

export function garmentWashHistoryKey(item: Pick<ColorLaundryItem, 'id' | 'color'>) {
  return `${item.id}::${item.color.trim().toLocaleLowerCase().replace(/\s+/g, ' ')}`
}

const isLightColor = (color: string) => /white|oatmeal|cream|beige|light gray|heather gray|light blue|sky blue|pastel/i.test(color)
const isDyeReleasingColor = (color: string) => /black|deep red|bright red|burgundy|indigo|navy|medium blue|cobalt|plum|purple|forest green/i.test(color)
const colorFamily = (color: string) => {
  if (/black/i.test(color)) return 'dark dye'
  if (/red|pink|burgundy/i.test(color)) return 'red dye'
  if (/blue|indigo|navy|cobalt/i.test(color)) return 'blue dye'
  if (/purple|plum/i.test(color)) return 'purple dye'
  if (/green/i.test(color)) return 'green dye'
  return 'loose dye'
}

function dyeProfile(item: ColorLaundryItem, washCount: number) {
  const fabric = item.fabric.toLowerCase()
  const ageFactor = washCount === 0 ? 1 : washCount === 1 ? .65 : washCount <= 3 ? .4 : .22
  if (/denim/.test(fabric)) return { risk: .8 * ageFactor, reason: 'Denim is often dyed near the yarn surface, so rubbing and water can release visible dye.' }
  if (/cotton|linen|cellulose/.test(fabric)) return { risk: .62 * ageFactor, reason: 'New plant-fiber fabric can carry some unfixed dye that rinses out over early washes.' }
  if (/silk|wool/.test(fabric)) return { risk: .52 * ageFactor, reason: 'Dyed protein fibers can release some color when wet, especially with warmth and movement.' }
  if (/polyester|nylon|spandex|elastane/.test(fabric)) return { risk: .22 * ageFactor, reason: 'Synthetic-fiber dyes are often more stable, though a new dark garment can still release a small amount of dye.' }
  return { risk: .45 * ageFactor, reason: 'A new dark garment can carry loose dye that moves into wash water.' }
}

export function evaluateColorWash(items: ColorLaundryItem[], history: Record<string, number>, temperature: string): ColorWashResult {
  const variations: Record<number, string> = {}
  const lightItems = items.map((item, index) => ({ item, index })).filter(({ item }) => isLightColor(item.color))
  const sources = items.map((item, index) => {
    const profile = dyeProfile(item, history[garmentWashHistoryKey(item)] || 0)
    return { item, index, ...profile }
  }).filter(({ item }) => isDyeReleasingColor(item.color)).sort((a, b) => b.risk - a.risk)
  const source = sources[0]
  if (!source || !lightItems.some(({ index }) => index !== source.index)) return { messages: [], variations }

  const temperatureFactor = temperature === 'Cold' ? .28 : temperature === 'Warm' ? .78 : 1
  const transferRisk = source.risk * temperatureFactor
  const targets = lightItems.filter(({ index }) => index !== source.index)
  const sourceColor = colorFamily(source.item.color)
  const visibleTransfer = temperature !== 'Cold' && transferRisk >= .16

  if (visibleTransfer) {
    const strength = transferRisk >= .45 ? 'visible' : 'faint'
    targets.forEach(({ item, index }) => {
      variations[index] = `${sourceColor} from ${source.item.name} transferred onto this lighter ${item.color.toLowerCase()} fabric. ${source.reason}`
    })
    variations[source.index] = `${source.item.color} dye released into the wash water. ${source.reason}`
    return {
      variations,
      messages: targets.map(({ item }) => `${item.name} came out with a ${strength} tint from ${lowercaseName(source.item.name)}.`),
    }
  }

  targets.forEach(({ item, index }) => {
    variations[index] = `No obvious tint appeared in this cold wash. ${source.item.name} is still a dark item to separate from lighter ${item.color.toLowerCase()} fabric, especially while new.`
  })
  variations[source.index] = `No visible color transfer occurred in this cold wash. ${source.reason}`
  return {
    variations,
    messages: [`No obvious color transfer appeared in the cold wash. Keeping ${lowercaseName(source.item.name)} with dark colors is still the lower-risk choice.`],
  }
}

const lowercaseName = (name: string) => name.charAt(0).toLowerCase() + name.slice(1)
