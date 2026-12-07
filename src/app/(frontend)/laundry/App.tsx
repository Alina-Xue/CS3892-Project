'use client'

import Image from 'next/image'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
const tshirtIcon = '/laundry-assets/tshirt.png'
const hoodieIcon = '/laundry-assets/hoodie.png'
const jeansIcon = '/laundry-assets/jeans.png'
const sweaterIcon = '/laundry-assets/sweater.png'
const blouseIcon = '/laundry-assets/blouse.png'
const leggingsIcon = '/laundry-assets/leggings.png'
const bathTowelIcon = '/laundry-assets/bath-towel.png'
const redSocksIcon = '/laundry-assets/red-socks.png'
const pinkShirtIcon = '/laundry-assets/new-garment-1.png'
const wrapDressIcon = '/laundry-assets/new-garment-2.png'
const sundressIcon = '/laundry-assets/new-garment-3.png'
const bomberJacketIcon = '/laundry-assets/new-garment-4.png'
const pajamaSetIcon = '/laundry-assets/new-garment-5.png'
const shortsIcon = '/laundry-assets/new-garment-6.png'
const pleatedSkirtIcon = '/laundry-assets/new-garment-7.png'
const sportsBraIcon = '/laundry-assets/new-garment-8.png'
const doNotWringIcon = '/laundry-assets/do-not-wring.png'
const dryingRackImage = '/laundry-assets/drying-rack.png'
import MaterialsLab from './MaterialsLab'
import { laundryAutomationPlan } from './laundryAutomation'
import { scratchRuleComplete, type ScratchRule } from './scratchLogic'
import UtilityIcon from './UtilityIcon'
import { materialForOutcome, type ChemistryId } from './chemistry'
import { evaluateColorWash, garmentWashHistoryKey } from './laundryColor'
import { journalSource, needsCapacityConfirmation, type JournalEntry } from './journal'
import { careLabelQuestions, type CareSymbolQuestion } from './labelQuiz'
import { fitImageWithin, instructionKeys, instructionText, scanFailureDetail, type GarmentAnalysis } from './garmentScan'
import { analyzeGarmentLocally } from './localGarmentScan'
const cottonTexture = '/laundry-assets/materials/cotton.jpg'
const denimTexture = '/laundry-assets/materials/denim.jpg'
const woolTexture = '/laundry-assets/materials/wool.jpg'

type Garment = {
  id: string; name: string; kind: string; fabric: string; color: string; washes: number
  wash: string; dry: string; tone: string; symbol: string; photo?: string
}

const garments: Garment[] = [
  { id: 'tee', name: 'White T-shirt', kind: 'T-shirt', fabric: '100% cotton', color: 'White', washes: 8, wash: 'Machine wash cold', dry: 'Tumble dry low', tone: '#f5f1e7', symbol: '♧' },
  { id: 'hoodie', name: 'Red hoodie', kind: 'Hoodie', fabric: 'Cotton blend', color: 'Deep red', washes: 1, wash: 'Wash cold with similar colors', dry: 'Tumble dry low', tone: '#9c3f3f', symbol: '♙' },
  { id: 'jeans', name: 'Indigo jeans', kind: 'Jeans', fabric: 'Denim', color: 'Indigo', washes: 4, wash: 'Wash cold inside out', dry: 'Hang dry preferred', tone: '#274565', symbol: 'ϟ' },
  { id: 'sweater', name: 'Wool sweater', kind: 'Sweater', fabric: '100% wool', color: 'Oatmeal', washes: 2, wash: 'Hand wash cold', dry: 'Dry flat', tone: '#cabb9d', symbol: '⌁' },
  { id: 'blouse', name: 'Silk blouse', kind: 'Blouse', fabric: '100% silk', color: 'Sage', washes: 3, wash: 'Hand wash gently', dry: 'Hang dry in shade', tone: '#849d86', symbol: '♡' },
  { id: 'leggings', name: 'Gym leggings', kind: 'Leggings', fabric: 'Polyester & elastane', color: 'Black', washes: 12, wash: 'Machine wash cold', dry: 'Do not tumble dry', tone: '#303b41', symbol: '≈' },
  { id: 'towel', name: 'Bath towel', kind: 'Towel', fabric: 'Heavy cotton', color: 'Sky blue', washes: 18, wash: 'Machine wash warm', dry: 'Tumble dry medium', tone: '#77aaca', symbol: '▤' },
  { id: 'socks', name: 'New red socks', kind: 'Socks', fabric: 'Cotton blend', color: 'Bright red', washes: 0, wash: 'Wash cold with similar colors', dry: 'Tumble dry low', tone: '#dc5e50', symbol: '∿' },
  { id: 'pink-shirt', name: 'Pink button-up shirt', kind: 'Shirt', fabric: '100% cotton', color: 'Blush pink', washes: 3, wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', tone: '#e8a8b8', symbol: '⌑' },
  { id: 'wrap-dress', name: 'Blue wrap dress', kind: 'Dress', fabric: '100% viscose', color: 'Powder blue', washes: 2, wash: 'Hand wash cold', dry: 'Hang dry in shade', tone: '#bdcce5', symbol: '⌇' },
  { id: 'sundress', name: 'Lilac sundress', kind: 'Dress', fabric: '100% rayon', color: 'Lilac', washes: 1, wash: 'Machine wash cold, delicate', dry: 'Hang dry', tone: '#cbb5de', symbol: '⌇' },
  { id: 'bomber-jacket', name: 'Tan bomber jacket', kind: 'Jacket', fabric: 'Nylon blend', color: 'Sand', washes: 5, wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', tone: '#d6b886', symbol: '⌂' },
  { id: 'pajama-set', name: 'Lavender pajama set', kind: 'Pajamas', fabric: 'Cotton modal blend', color: 'Lavender', washes: 6, wash: 'Machine wash cold, gentle cycle', dry: 'Tumble dry low', tone: '#b9a7d5', symbol: '☾' },
  { id: 'shorts', name: 'Sky blue shorts', kind: 'Shorts', fabric: 'Cotton blend', color: 'Sky blue', washes: 7, wash: 'Machine wash cold', dry: 'Tumble dry low', tone: '#84b8e0', symbol: '⌁' },
  { id: 'pleated-skirt', name: 'Coral pleated skirt', kind: 'Skirt', fabric: '100% polyester', color: 'Coral', washes: 4, wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', tone: '#d36e5d', symbol: '⌄' },
  { id: 'sports-bra', name: 'Pink sports bra', kind: 'Sports bra', fabric: 'Nylon & spandex', color: 'Rose pink', washes: 9, wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', tone: '#dd849a', symbol: '◒' },
]

type ColorOption = { name: string; tone: string }
const colorOptionsByGarment: Record<string, ColorOption[]> = {
  tee: [{ name: 'White', tone: '#f5f1e7' }, { name: 'Black', tone: '#30313a' }, { name: 'Navy blue', tone: '#384f7d' }, { name: 'Heather gray', tone: '#9b9ba1' }],
  hoodie: [{ name: 'Deep red', tone: '#9c3f3f' }, { name: 'Black', tone: '#30313a' }, { name: 'Navy blue', tone: '#384f7d' }, { name: 'Light gray', tone: '#b1b1b5' }],
  jeans: [{ name: 'Indigo blue', tone: '#274565' }, { name: 'Light blue', tone: '#79a2c9' }, { name: 'Black', tone: '#30313a' }, { name: 'Medium blue', tone: '#416d9c' }],
  sweater: [{ name: 'Oatmeal', tone: '#cabb9d' }, { name: 'Black', tone: '#30313a' }, { name: 'Navy blue', tone: '#384f7d' }, { name: 'Forest green', tone: '#547661' }],
  blouse: [{ name: 'Sage green', tone: '#849d86' }, { name: 'White', tone: '#f5f1e7' }, { name: 'Black', tone: '#30313a' }, { name: 'Dusty blue', tone: '#7c97b0' }],
  leggings: [{ name: 'Black', tone: '#303b41' }, { name: 'Charcoal gray', tone: '#575a60' }, { name: 'Navy blue', tone: '#384f7d' }, { name: 'Plum purple', tone: '#6b527c' }],
  towel: [{ name: 'Sky blue', tone: '#77aaca' }, { name: 'White', tone: '#f5f1e7' }, { name: 'Light gray', tone: '#b1b1b5' }, { name: 'Sage green', tone: '#849d86' }],
  socks: [{ name: 'Bright red', tone: '#dc5e50' }, { name: 'Black', tone: '#30313a' }, { name: 'White', tone: '#f5f1e7' }, { name: 'Navy blue', tone: '#384f7d' }],
}
const defaultColorOptions: ColorOption[] = [{ name: 'Black', tone: '#30313a' }, { name: 'White', tone: '#f5f1e7' }, { name: 'Navy blue', tone: '#384f7d' }, { name: 'Light gray', tone: '#b1b1b5' }]
const optionsForGarment = (garment: Garment) => colorOptionsByGarment[garment.id] || defaultColorOptions
const coloredGarment = (garment: Garment, option: ColorOption): Garment => ({
  ...garment,
  name: `${option.name} ${garment.kind}`,
  color: option.name,
  tone: option.tone,
})

const simulationStages = ['Build load', 'Wash', 'Dry', 'Observe']
const washOptions = { Temperature: ['Cold', 'Warm', 'Hot'], Cycle: ['Normal', 'Delicate', 'Heavy', 'Hand wash'], Spin: ['Low', 'Medium', 'High'] }
const heatOptions = ['No heat', 'Low heat', 'Medium heat', 'High heat']
type DryChoice = { method: 'dryer' | 'hang' }
type CycleResult = { kind: 'wash' | 'dry'; messages: string[] }
const lowercaseItemName = (name: string) => name.charAt(0).toLowerCase() + name.slice(1)
const isFadeProneColor = (color: string) => /deep red|bright red|burgundy|indigo|navy|medium blue|cobalt|black|plum|purple|forest green/i.test(color)

function CapacityWarning({ onCancel, onProceed }: { onCancel: () => void; onProceed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => { element?.close() }
  }, [])
  return <dialog ref={dialog} aria-labelledby="washer-capacity-title" aria-describedby="washer-capacity-description" onCancel={event => { event.preventDefault(); onCancel() }} className="fixed inset-0 m-auto w-[min(420px,calc(100%-32px))] rounded-3xl border border-[#d9cfe5] bg-[#fffaf5] p-7 text-[#302646] shadow-2xl backdrop:bg-[#302646]/60">
    <h2 id="washer-capacity-title" className="mb-3 font-[Fraunces,serif] text-2xl">A little too full?</h2>
    <p id="washer-capacity-description" className="text-sm leading-7">The washer may be too full to properly dry clothes. Proceed anyway?</p>
    <div className="mt-6 flex flex-wrap justify-end gap-3"><button autoFocus className="secondary" onClick={onCancel}>Go back</button><button className="primary" onClick={onProceed}>Proceed anyway</button></div>
  </dialog>
}

function JournalSidebar({ entries, onClose, initialSource = 'laundry' }: { entries: JournalEntry[]; onClose: () => void; initialSource?: 'fab' | 'laundry' }) {
  const [activeSource, setActiveSource] = useState(initialSource)
  const journalId = useId()
  const sources = ['fab', 'laundry'] as const
  const selectTab = (source: 'fab' | 'laundry') => {
    setActiveSource(source)
    document.getElementById(`${journalId}-${source}-tab`)?.focus()
  }
  return <>
    <div className="journal-backdrop" onClick={onClose} />
    <aside className="journal-sidebar">
      <div className="journal-sidebar-head">
        <h2>Laundry Journal</h2>
        <button className="journal-close" onClick={onClose} aria-label="Close journal">×</button>
      </div>
      <div role="tablist" aria-label="Journal observations" className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-[#eee7f5] p-1.5 font-['DM_Sans',sans-serif]">
        {sources.map(source => <button key={source} role="tab" id={`${journalId}-${source}-tab`} aria-selected={activeSource === source} aria-controls={`${journalId}-${source}-panel`} tabIndex={activeSource === source ? 0 : -1} onClick={() => setActiveSource(source)} onKeyDown={event => {
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
            event.preventDefault()
            selectTab(event.key === 'Home' ? 'fab' : event.key === 'End' ? 'laundry' : activeSource === 'fab' ? 'laundry' : 'fab')
          }
        }} className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold transition ${activeSource === source ? 'border-[#d8cfdf] bg-[#fffaf5] text-[#514479] shadow-sm' : 'border-transparent bg-transparent text-[#71647f] hover:bg-white/50'}`}>{source === 'fab' ? 'Fab Lab' : 'Laundry Lab'}</button>)}
      </div>
      {sources.map(source => <section key={source} role="tabpanel" id={`${journalId}-${source}-panel`} aria-labelledby={`${journalId}-${source}-tab`} hidden={activeSource !== source} tabIndex={0} className="mb-7">
        <h3 className="m-0 border-b border-[#d8cfdf] pb-3 font-[Fraunces,serif] text-2xl text-[#514479]">{source === 'fab' ? 'Fab Lab' : 'Laundry Lab'} observations</h3>
        {entries.filter(entry => journalSource(entry) === source).length === 0
          ? <p className="journal-empty">{source === 'fab' ? 'No Fab Lab observations yet. Use “Add observation to journal” in Compare to keep a water-drop observation.' : 'No Laundry Lab observations yet. Complete a laundry cycle and save your observation.'}</p>
          : entries.filter(entry => journalSource(entry) === source).map(entry => (
          <article className="journal-entry" key={entry.id}>
            <time className="journal-date">Entry {entry.entryNumber}</time>
            {source === 'laundry' && <div className="journal-swatches">
              {entry.items.map((item, i) => <span key={i} className="journal-swatch" style={{ background: item.tone }} title={item.name} />)}
              <span className="journal-items-label">{entry.items.map(i => lowercaseItemName(i.name)).join(', ')}</span>
            </div>}
            <div className="journal-outcomes">
              {entry.outcomes.map((o, i) => (
                <p key={i} className="journal-outcome-line"><strong>{o.name}</strong> — {o.text}</p>
              ))}
            </div>
            {entry.note && !/saved from (fab|materials) lab/i.test(entry.note) && <p className="journal-note">"{entry.note}"</p>}
          </article>
        ))
        }
      </section>)}
    </aside>
  </>
}

type CareMark = 'wash' | 'bleach' | 'tumble' | 'dry' | 'iron' | 'dryclean'
const careLessons: { id: CareMark; title: string; rule: string; detail: string; examples: string[] }[] = [
  { id: 'wash', title: 'Machine wash', rule: 'Tub = wash temperature + cycle', detail: 'American labels use the tub for machine washing. Dots indicate temperature; bars below the tub lower the allowed agitation.', examples: ['• cool / cold · •• warm · ••• hot', 'plain tub = normal cycle', 'one bar = permanent press · two bars = gentle', 'crossed tub = do not wash · hand in tub = hand wash'] },
  { id: 'bleach', title: 'Bleach', rule: 'Triangle = bleaching guidance', detail: 'The triangle says whether bleach is compatible with the garment and, if so, which kind to use.', examples: ['empty triangle = any bleach when needed', 'two diagonal lines = non-chlorine bleach only', 'crossed triangle = do not bleach'] },
  { id: 'tumble', title: 'Tumble dry', rule: 'Square + circle = dryer heat + cycle', detail: 'The circle inside a square is a clothes dryer. A solid circle means no heat; dots set the maximum heat. Bars below the symbol identify the dryer cycle.', examples: ['solid circle = no heat · 1 / 2 / 3 dots = low / medium / high', 'empty circle = any heat', 'plain = normal · one bar = permanent press · two bars = gentle', 'crossed symbol = do not tumble dry'] },
  { id: 'dry', title: 'Natural dry', rule: 'Square = air-drying method', detail: 'A plain square gives an air-drying instruction instead of a tumble-dryer instruction. Added lines explain how to place the garment while it dries.', examples: ['curved line = line dry / hang to dry', 'three vertical lines = drip dry · horizontal line = dry flat', 'diagonal corner = dry in the shade', 'crossed square = do not dry · crossed twisted cloth = do not wring'] },
  { id: 'iron', title: 'Iron', rule: 'Iron + dots = maximum heat', detail: 'Dots set the highest safe soleplate temperature. Steam has its own prohibition mark.', examples: ['one dot = low · two = medium · three = high', 'crossed steam = do not steam', 'crossed iron = do not iron'] },
  { id: 'dryclean', title: 'Dry clean', rule: 'Circle = professional textile care', detail: 'A circle is a professional-cleaning instruction—not a home-washing setting. Letters give solvent guidance to the cleaner.', examples: ['plain circle = dry clean', 'P / F letters guide the cleaner', 'crossed circle = do not dry clean'] },
]

function CareSymbol({ type, crossed = false, dots = 0, bars = 0, bleachLines = false, noHeat = false, noSteam = false, dryMode }: CareSymbolQuestion) {
  if (type === 'dry' && dryMode === 'no-wring') return <Image width={900} height={750} className="care-symbol do-not-wring-symbol" src={doNotWringIcon} alt="Do not wring" />
  const line = { stroke: 'currentColor', strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return <svg className="care-symbol" viewBox="0 0 64 64" aria-hidden="true">
    {type === 'wash' && <><path {...line} d="M10 15h44l-4 33H14z"/><path {...line} d="M17 27c4-5 8 5 15 0s10-5 15 0"/>{Array.from({ length: dots || 1 }).map((_, i) => <circle key={i} cx={32 + (i - ((dots || 1) - 1) / 2) * 8} cy="39" r="2.5" fill="currentColor" />)}{Array.from({ length: bars }).map((_, i) => <path key={`bar-${i}`} {...line} d={`M17 ${53 + i * 5}h30`} />)}</>}
    {type === 'bleach' && <><path {...line} d="M32 11 56 53H8z"/>{bleachLines && <><path {...line} d="M20 48 36 23"/><path {...line} d="M29 49 44 36"/></>}</>}
    {type === 'tumble' && <><rect {...line} x="9" y="5" width="46" height="46"/><circle {...line} cx="32" cy="28" r="14" fill={noHeat ? 'currentColor' : 'none'}/>{Array.from({ length: dots }).map((_, i) => <circle key={i} cx={32 + (i - (dots - 1) / 2) * 8} cy="28" r="2.7" fill="currentColor" />)}{Array.from({ length: bars }).map((_, i) => <path key={`bar-${i}`} {...line} d={`M15 ${57 + i * 5}h34`} />)}</>}
    {type === 'dry' && <>
      <rect {...line} x="9" y="9" width="46" height="46"/>
      {dryMode === 'line' && <path {...line} d="M17 18c5 5 10 7 15 7s10-2 15-7"/>}
      {dryMode === 'drip' && <><path {...line} d="M22 19v26M32 19v26M42 19v26"/></>}
      {dryMode === 'flat' && <path {...line} d="M19 32h26"/>}
      {dryMode === 'shade' && <path {...line} d="M13 28 28 13M13 19l6-6"/>}
      {(dryMode === 'no-dry' || crossed) && <><path {...line} d="m10 10 44 44"/><path {...line} d="M54 10 10 54"/></>}
    </>}
    {type === 'iron' && <><path {...line} d="M12 43c0-10 4-19 11-23h23c4 3 6 8 6 15v8z"/><path {...line} d="M12 43h43"/>{Array.from({ length: dots || 1 }).map((_, i) => <circle key={i} cx={32 + (i - ((dots || 1) - 1) / 2) * 8} cy="35" r="2.2" fill="currentColor" />)}{noSteam && <><path {...line} d="M20 14c2-3 5-3 7 0s5 3 7 0 5-3 7 0"/><path {...line} d="m19 8 25 13"/><path {...line} d="m44 8-25 13"/></>}</>}
    {type === 'dryclean' && <circle {...line} cx="32" cy="32" r="21"/>}
    {crossed && <><path {...line} d="m10 10 44 44"/><path {...line} d="M54 10 10 54"/></>}
  </svg>
}

function LabelPractice() {
  const [index, setIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [fadingOut, setFadingOut] = useState(false)
  const promptId = useId()
  const question = careLabelQuestions[index]
  const answered = selectedAnswer !== null
  const correct = selectedAnswer === question.answer

  useEffect(() => {
    if (!answered) return
    const timeout = window.setTimeout(() => setFadingOut(true), correct ? 2000 : 7000)
    return () => window.clearTimeout(timeout)
  }, [answered, correct])

  useEffect(() => {
    if (!fadingOut) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = window.setTimeout(() => {
      setIndex(current => (current + 1) % careLabelQuestions.length)
      setSelectedAnswer(null)
      setFadingOut(false)
    }, reduceMotion ? 0 : 220)
    return () => window.clearTimeout(timeout)
  }, [fadingOut])

  return <aside className="label-readout min-w-0" aria-label="Care symbol practice">
    <header className="readout-head">
      <p className="eyebrow">01 / Symbol practice</p>
      <h2>Read the symbol.</h2>
      <p>Pick an answer. The next question appears automatically.</p>
    </header>
    <div className={`grid gap-3 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-in-out ${fadingOut ? 'motion-safe:opacity-0' : ''}`}>
      <div className="grid gap-3 rounded-2xl border border-[#e1dcef] bg-[#f4f1fa] p-4">
        <div className="mx-auto size-14 text-[#514479]"><CareSymbol {...question.symbol} /></div>
        <h3 id={promptId} aria-live="polite" className="m-0 text-base font-bold leading-snug">{question.prompt}</h3>
      </div>
      <div role="group" aria-labelledby={promptId} className="grid gap-2">
        {question.choices.map((choice, choiceIndex) => {
          const showCorrect = answered && choiceIndex === question.answer
          const showIncorrect = answered && choiceIndex === selectedAnswer && !showCorrect
          return <button
            key={choiceIndex}
            type="button"
            aria-disabled={answered}
            onClick={() => { if (!answered) setSelectedAnswer(choiceIndex) }}
            className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13px] font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#655a9c] ${showCorrect ? 'border-[#7bb092] bg-[#edf8f1] text-[#24583f]' : showIncorrect ? 'border-[#ce8894] bg-[#fff0f2] text-[#98394c]' : 'border-[#ded9e8] bg-[#fbfafe] text-[#4f485e] aria-disabled:cursor-default aria-[disabled=false]:hover:border-[#bdb4d7] aria-[disabled=false]:hover:bg-[#f2f0f8]'}`}
          >
            <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-current/25 bg-white font-['Roboto_Mono',monospace] text-[10px]">{String.fromCharCode(65 + choiceIndex)}</span>
            <span className="flex-1">{choice}</span>
            {(showCorrect || showIncorrect) && <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={showCorrect ? 'm5 12 4 4 10-10' : 'm6 6 12 12M18 6 6 18'} /></svg>}
          </button>
        })}
      </div>
      <div role="status" aria-atomic="true">
        {answered && (correct ? <span className="sr-only">Correct.</span> :
          <div className="rounded-xl bg-[#fff0f2] px-3.5 py-3 text-[13px] leading-relaxed text-[#98394c]">
            <strong>Not quite. Correct answer: {question.choices[question.answer]}.</strong>
            <p className="mb-0 mt-1">{question.explanation}</p>
          </div>)}
      </div>
    </div>
  </aside>
}

function GarmentShape({ garment, small = false }: { garment: Garment; small?: boolean }) {
  const colorFilterId = `garment-color-${useId().replace(/:/g, '')}`
  const isTshirt = garment.id === 'tee'
  const isHoodie = garment.id === 'hoodie'
  const isJeans = garment.id === 'jeans'
  const isSweater = garment.id === 'sweater'
  const isBlouse = garment.id === 'blouse'
  const isLeggings = garment.id === 'leggings'
  const isTowel = garment.id === 'towel'
  const isSocks = garment.id === 'socks'
  const newGarmentIcons: Record<string, string> = { 'pink-shirt': pinkShirtIcon, 'wrap-dress': wrapDressIcon, sundress: sundressIcon, 'bomber-jacket': bomberJacketIcon, 'pajama-set': pajamaSetIcon, shorts: shortsIcon, 'pleated-skirt': pleatedSkirtIcon, 'sports-bra': sportsBraIcon }
  const newGarmentIcon = newGarmentIcons[garment.id]
  const illustration = isTshirt ? tshirtIcon : isHoodie ? hoodieIcon : isJeans ? jeansIcon : isSweater ? sweaterIcon : isBlouse ? blouseIcon : isLeggings ? leggingsIcon : isTowel ? bathTowelIcon : isSocks ? redSocksIcon : newGarmentIcon
  const illustrationClass = isTshirt ? 'tshirt-icon' : isHoodie ? 'hoodie-icon' : isJeans ? 'jeans-icon' : isSweater ? 'sweater-icon' : isBlouse ? 'blouse-icon' : isLeggings ? 'leggings-icon' : isTowel ? 'bath-towel-icon' : isSocks ? 'red-socks-icon' : 'new-garment-icon'
  const isIllustrated = isTshirt || isHoodie || isJeans || isSweater || isBlouse || isLeggings || isTowel || isSocks || Boolean(newGarmentIcon)
  return <div className={`garment-shape ${small ? 'small' : ''} ${garment.photo ? 'has-photo' : ''} ${isIllustrated ? 'color-tintable' : ''} ${isTshirt ? 'has-tshirt' : ''} ${isHoodie ? 'has-hoodie' : ''} ${isJeans ? 'has-jeans' : ''} ${isSweater ? 'has-sweater' : ''} ${isBlouse ? 'has-blouse' : ''} ${isLeggings ? 'has-leggings' : ''} ${isTowel ? 'has-towel' : ''} ${isSocks ? 'has-socks' : ''} ${newGarmentIcon ? 'has-new-garment' : ''}`} style={{ '--tone': garment.tone } as React.CSSProperties}>
    {garment.photo ? <Image width={900} height={750} className="custom-garment-photo" src={garment.photo} alt="" /> : illustration ? <>
      <svg className="garment-filter-definition" width="0" height="0" aria-hidden="true">
        <filter id={colorFilterId} colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0" result="gray" />
          <feFlood floodColor={garment.tone} result="color" />
          <feComposite in="color" in2="SourceAlpha" operator="in" result="tint" />
          <feComposite in="gray" in2="tint" operator="arithmetic" k2=".28" k3=".82" result="colored" />
          <feComposite in="colored" in2="SourceAlpha" operator="in" />
        </filter>
      </svg>
      <Image width={900} height={750} className={illustrationClass} src={illustration} alt="" style={{ filter: `url(#${colorFilterId})` }} />
    </> : <span>{garment.symbol}</span>}
  </div>
}

const categoryCare: Record<string, Pick<Garment, 'fabric' | 'wash' | 'dry' | 'symbol'>> = {
  'T-shirt': { fabric: 'Everyday fabric', wash: 'Machine wash cold', dry: 'Tumble dry low', symbol: 'T' },
  Shirt: { fabric: 'Everyday fabric', wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', symbol: 'S' },
  Sweater: { fabric: 'Knit fabric', wash: 'Hand wash cold', dry: 'Dry flat', symbol: 'K' },
  Pants: { fabric: 'Everyday fabric', wash: 'Machine wash cold', dry: 'Hang dry preferred', symbol: 'P' },
  Dress: { fabric: 'Everyday fabric', wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', symbol: 'D' },
  Jacket: { fabric: 'Outerwear fabric', wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', symbol: 'J' },
  Other: { fabric: 'Unknown fabric', wash: 'Machine wash cold, gentle cycle', dry: 'Hang dry', symbol: '?' },
}

function colorTone(color: string) {
  const value = color.toLowerCase()
  if (value.includes('black')) return '#34313a'
  if (value.includes('white') || value.includes('cream')) return '#eeeae2'
  if (value.includes('red')) return '#b45f68'
  if (value.includes('pink')) return '#d99ab5'
  if (value.includes('blue') || value.includes('navy')) return '#6682ad'
  if (value.includes('green')) return '#789b88'
  if (value.includes('yellow') || value.includes('gold')) return '#d8b965'
  if (value.includes('brown') || value.includes('tan')) return '#a98b74'
  if (value.includes('gray') || value.includes('grey')) return '#9996a0'
  return '#9a91c3'
}

function CameraIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3l1.4-2h7.2l1.4 2h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z"/><circle cx="12" cy="13" r="3.6"/></svg>
}

function AddClothingModal({ onClose, onSave }: { onClose: () => void; onSave: (garment: Garment) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const labelFileRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState('')
  const [labelPhoto, setLabelPhoto] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [cameraLoading, setCameraLoading] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [scanLoading, setScanLoading] = useState(false)
  const [scanError, setScanError] = useState('')
  const [scanDebugError, setScanDebugError] = useState('')
  const [scanProgress, setScanProgress] = useState('')
  const [scanResult, setScanResult] = useState<GarmentAnalysis | null>(null)
  const [name, setName] = useState('')
  const [kind, setKind] = useState('T-shirt')
  const [color, setColor] = useState('')
  const [fabric, setFabric] = useState('')

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    setCameraActive(false)
  }

  const startCamera = async () => {
    stopCamera()
    setPhoto('')
    setCameraError('')
    setScanResult(null)
    setScanError('')
    setScanDebugError('')
    setCameraLoading(true)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('This browser does not support camera access. You can upload a photo instead.')
      setCameraLoading(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
        await videoRef.current.play()
      }
    } catch (error) {
      const denied = error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'SecurityError')
      setCameraError(denied
        ? 'Camera access was blocked. Allow camera permission in your browser settings, or upload a photo instead.'
        : 'We could not start the camera. Check that it is available, then try again or upload a photo.')
    } finally {
      setCameraLoading(false)
    }
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => {
      stopCamera()
      window.removeEventListener('keydown', handleKey)
    }
  }, [])

  const canvasToJpeg = (source: CanvasImageSource, width: number, height: number) => {
    const fitted = fitImageWithin(width, height)
    const canvas = document.createElement('canvas')
    canvas.width = fitted.width
    canvas.height = fitted.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Your browser could not prepare this image.')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, fitted.width, fitted.height)
    context.drawImage(source, 0, 0, width, height, 0, 0, fitted.width, fitted.height)
    return canvas.toDataURL('image/jpeg', .84)
  }

  const capture = () => {
    const video = videoRef.current
    if (!video?.videoWidth) return
    setPhoto(canvasToJpeg(video, video.videoWidth, video.videoHeight))
    setScanResult(null)
    setScanError('')
    stopCamera()
  }

  const resizeUpload = (file?: File) => new Promise<string>((resolve, reject) => {
    if (!file) return reject(new Error('Choose an image to continue.'))
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file.'))
    const reader = new FileReader()
    reader.onload = () => {
      const image = new window.Image()
      image.onload = () => {
        try { resolve(canvasToJpeg(image, image.naturalWidth, image.naturalHeight)) }
        catch (error) { reject(error) }
      }
      image.onerror = () => reject(new Error('That image could not be opened. Please choose another one.'))
      image.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('That image could not be read. Please choose another one.'))
    reader.readAsDataURL(file)
  })

  const useUpload = async (file?: File) => {
    if (!file) return
    try {
      setPhoto(await resizeUpload(file))
      setCameraError('')
      setScanResult(null)
      setScanError('')
      setScanDebugError('')
      stopCamera()
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : 'That image could not be read. Please choose another one.')
    } finally {
      setCameraLoading(false)
    }
  }

  const useLabelUpload = async (file?: File) => {
    if (!file) return
    try {
      setLabelPhoto(await resizeUpload(file))
      setScanResult(null)
      setScanError('')
      setScanDebugError('')
    } catch (error) {
      setScanError(error instanceof Error ? error.message : 'That label photo could not be read. Please choose another one.')
    }
  }

  const scanClothing = async () => {
    if (!photo && !labelPhoto) return
    setScanLoading(true)
    setScanError('')
    setScanDebugError('')
    setScanResult(null)
    setScanProgress('')
    try {
      // Runs entirely in the browser: canvas color analysis + Tesseract.js OCR on the label.
      const analysis = await analyzeGarmentLocally(photo, labelPhoto, setScanProgress)
      setScanResult(analysis)
      if (analysis.color?.name) setColor(analysis.color.name)
      if (analysis.fabric) setFabric(analysis.fabric)
      if (analysis.garment_kind && analysis.garment_kind in categoryCare) setKind(analysis.garment_kind)
    } catch (error) {
      const detail = await scanFailureDetail(error)
      console.error('local garment scan failed', { message: detail || 'Unknown error' })
      setScanError('We could not read this garment. Try a clearer, well-lit, close-up photo of the label.')
      setScanDebugError(detail || 'The on-device scanner stopped unexpectedly.')
    } finally {
      setScanLoading(false)
    }
  }

  const saveItem = (event: React.FormEvent) => {
    event.preventDefault()
    if (!photo || !name.trim() || !color.trim() || !fabric.trim()) return
    const care = categoryCare[kind] || categoryCare.Other
    onSave({
      id: `custom-${Date.now()}`,
      name: name.trim(),
      kind,
      color: color.trim(),
      tone: colorTone(color),
      washes: 0,
      photo,
      ...care,
      fabric: fabric.trim(),
    })
  }

  return <div className="camera-modal" role="dialog" aria-modal="true" aria-labelledby="camera-title">
    <button className="camera-backdrop" onClick={onClose} aria-label="Close add clothing dialog" />
    <section className="camera-card">
      <header className="camera-card-head">
        <div><p className="eyebrow">Your virtual wardrobe</p><h2 id="camera-title">Add your own clothes</h2></div>
        <button className="camera-close" onClick={onClose} aria-label="Close">×</button>
      </header>
      <div className="camera-content">
        <div>
          <p className="photo-field-label">Photo of the clothing</p>
          <div className="camera-view">
            {photo
              ? <Image width={900} height={750} src={photo} alt="Your captured clothing item" />
              : <video ref={videoRef} autoPlay playsInline muted aria-label="Live camera preview" />}
            {!photo && cameraLoading && <div className="camera-status"><span className="camera-spinner" />Starting camera…</div>}
            {!photo && !cameraLoading && !cameraError && !cameraActive && <div className="camera-status"><CameraIcon /><strong>Ready to use your camera?</strong><p>We will ask for permission only after you choose to enable it.</p><button className="primary" type="button" onClick={startCamera}>Enable camera</button></div>}
            {!photo && cameraError && <div className="camera-error"><strong>Camera unavailable</strong><p>{cameraError}</p><button className="secondary" onClick={startCamera}>Try again</button></div>}
          </div>
          <div className="camera-actions">
            {photo
              ? <button className="secondary" type="button" onClick={startCamera}>Retake photo</button>
              : <button className="capture-button" type="button" onClick={capture} disabled={cameraLoading || !!cameraError}><span />Capture</button>}
            <button className="upload-button" type="button" onClick={() => fileRef.current?.click()}>{photo ? 'Choose another image' : 'Upload existing image'}</button>
            <input ref={fileRef} className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={event => useUpload(event.target.files?.[0])} />
          </div>
          <section className="label-photo-card">
            <div><p className="eyebrow">For a better reading</p><h3>Photo of the care label</h3><p>Fill the frame with the printed label in clear, even light.</p></div>
            {labelPhoto ? <Image width={1024} height={768} src={labelPhoto} alt="Your care label photo" /> : <button type="button" className="label-photo-placeholder" onClick={() => labelFileRef.current?.click()}><CameraIcon /><span>Take or choose label photo</span></button>}
            <button type="button" className="upload-button" onClick={() => labelFileRef.current?.click()}>{labelPhoto ? 'Retake label photo' : 'Upload label photo'}</button>
            <input ref={labelFileRef} className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={event => useLabelUpload(event.target.files?.[0])} />
            <button type="button" className="primary full scan-clothing-button" disabled={(!photo && !labelPhoto) || scanLoading} onClick={scanClothing}>{scanLoading ? (labelPhoto ? 'Reading your label…' : 'Looking at your garment…') : 'Scan clothing'} {!scanLoading && <span>→</span>}</button>
          </section>
        </div>
        <form className="clothing-form" onSubmit={saveItem}>
          <label>Clothing name<input value={name} onChange={event => setName(event.target.value)} placeholder="e.g. My favorite hoodie" disabled={!photo} required /></label>
          <label>Category<select value={kind} onChange={event => setKind(event.target.value)} disabled={!photo}>{Object.keys(categoryCare).map(category => <option key={category}>{category}</option>)}</select></label>
          <label>Color<input value={color} onChange={event => setColor(event.target.value)} placeholder="e.g. Forest green" disabled={!photo} required /></label>
          <label>Fabric<input value={fabric} onChange={event => setFabric(event.target.value)} placeholder="e.g. 100% cotton" disabled={!photo} required /></label>
          <p className="care-default">You can use the suggested gentle-care settings in the simulation.</p>
          <button className="primary full" disabled={!photo || !name.trim() || !color.trim() || !fabric.trim()}>Save to my wardrobe <span>→</span></button>
        </form>
        {(scanLoading || scanError || scanResult) && <section className="garment-scan-panel" aria-live="polite">
          {scanLoading && <div className="scan-reading"><span className="camera-spinner" /><div><h3>{labelPhoto ? 'Reading your label…' : 'Looking at your garment…'}</h3><p>{scanProgress || 'Looking at color, fabric, and each care instruction.'}</p></div></div>}
          {scanError && <div className="scan-error"><strong>We could not finish the scan.</strong><p>{scanError}</p>{scanDebugError && <small>{scanDebugError}</small>}<button type="button" className="secondary" onClick={scanClothing}>Try again</button></div>}
          {scanResult && <>
            <div className="scan-result-head"><div><p className="eyebrow">Scan result</p><h3>Your garment care guide</h3></div>{scanResult.color && <div className="scan-color">{scanResult.color.primary_hex && <i style={{ background: scanResult.color.primary_hex }} aria-hidden="true" />}<span>{scanResult.color.name && <strong>{scanResult.color.name}</strong>}{scanResult.color.color_group && <small>{scanResult.color.color_group}</small>}</span></div>}</div>
            {scanResult.label_confidence === 'low' && labelPhoto && <div className="scan-confidence"><strong>The label was hard to read.</strong><p>Please retake a clearer, closer photo of the care label.</p><button type="button" onClick={() => labelFileRef.current?.click()}>Retake label photo</button></div>}
            {!labelPhoto && <p className="scan-label-note">Add a care label photo for exact washing instructions.</p>}
            {scanResult.fabric && <div className="scan-fabric"><span>{scanResult.fabric_source === 'photo' ? 'Fabric (estimated from photo)' : 'Fabric'}</span><strong>{scanResult.fabric}</strong></div>}
            {instructionKeys.some(({ key }) => instructionText(scanResult, key)) && <div className="scan-instructions">{instructionKeys.map(({ key, label }) => {
              const instruction = instructionText(scanResult, key)
              return instruction ? <div key={key}><span className="scan-care-icon"><CareSymbol type={key === 'dry_clean' ? 'dryclean' : key === 'dry' ? 'tumble' : key} /></span><span><small>{label}</small><strong>{instruction}</strong></span></div> : null
            })}</div>}
            {scanResult.tips.length > 0 && <div className="scan-tips"><h4>Helpful tips</h4><ul>{scanResult.tips.map((tip, index) => <li key={`${tip}-${index}`}>{tip}</li>)}</ul></div>}
          </>}
        </section>}
      </div>
    </section>
  </div>
}

function CareLabel({ garment, compact = false }: { garment: Garment; compact?: boolean }) {
  const washDots = garment.wash.toLowerCase().includes('warm') ? 2 : garment.wash.toLowerCase().includes('hot') ? 3 : 1
  const dryText = garment.dry.toLowerCase()
  const drySymbol = dryText.includes('do not tumble') ? <CareSymbol type="tumble" crossed /> : dryText.includes('hang dry') ? <CareSymbol type="dry" dryMode="line" /> : dryText.includes('dry flat') ? <CareSymbol type="dry" dryMode="flat" /> : <CareSymbol type="tumble" dots={dryText.includes('medium') ? 2 : 1} />
  return <div className={`care-label ${compact ? 'compact' : ''}`}>
    {!compact && <p className="eyebrow">care label · <span className="garment-kind">{garment.kind}</span></p>}
    <h3>{garment.fabric}</h3>
    <div className="symbol-row"><span title={garment.wash}><CareSymbol type="wash" dots={washDots} /></span><span title={garment.dry}>{drySymbol}</span><span title="Low heat iron"><CareSymbol type="iron" dots={1} /></span></div>
    {!compact && <><p><strong>Wash</strong>{garment.wash}</p><p><strong>Dry</strong>{garment.dry}</p></>}
  </div>
}
function Appliance({ type, load, display }: { type: 'Washer' | 'Dryer'; load: Garment[]; display: string }) {
  const garmentWidth = Math.min(36, Math.max(12, Math.floor(180 / Math.ceil(Math.sqrt(load.length || 1)))))
  const loadStyle = {
    '--garment-width': `${garmentWidth}px`,
    '--garment-height': `${garmentWidth * 1.111}px`,
    '--garment-symbol-size': `${garmentWidth * .417}px`,
    '--garment-gap': `${Math.min(5, Math.max(1, garmentWidth / 7))}px`,
  } as React.CSSProperties

  return <div className="appliance"><div className="appliance-top"><span>{type.toUpperCase()}</span><b>{display}</b><i></i></div><div className="door"><div className="door-glass" style={loadStyle}>{load.map((g, i) => <GarmentShape key={`${g.id}${i}`} garment={g} small />)}</div></div><div className="appliance-foot"><span></span><span></span></div></div>
}

function DryingRack({ load: _load }: { load: Garment[] }) {
  return <div className="appliance drying-rack">
    <div className="appliance-top"><span>RACK</span><b>AIR DRY</b><i style={{ background: '#b8d4c2' }}></i></div>
    <div className="rack-visual"><Image width={900} height={750} src={dryingRackImage} alt="Freestanding drying rack with four blue hangers" /></div>
    <div className="appliance-foot"><span></span><span></span></div>
  </div>
}

export default function App() {
  const [view, setView] = useState<'home' | 'labels' | 'materials' | 'simulation'>('home')
  const [stage, setStage] = useState(0)
  const [selected, setSelected] = useState(garments[0])
  const [load, setLoad] = useState<Garment[]>([])
  const [logicRules, setLogicRules] = useState<ScratchRule[]>([])
  const [automationEnabled, setAutomationEnabled] = useState(false)
  const [openCreate, setOpenCreate] = useState(false)
  const [wash, setWash] = useState({ Temperature: 'Cold', Cycle: 'Normal', Spin: 'Medium' })
  const [dryChoices, setDryChoices] = useState<Record<number, DryChoice>>({})
  const [dryerHeat, setDryerHeat] = useState('Low heat')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [history, setHistory] = useState<Record<string, number>>({})
  const [runOutcomes, setRunOutcomes] = useState<Record<number, string>>({})
  const [activeLesson, setActiveLesson] = useState<CareMark>('wash')
  const [careLabelOpen, setCareLabelOpen] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([])
  const [processing, setProcessing] = useState<'washing' | 'drying' | null>(null)
  const [cycleResult, setCycleResult] = useState<CycleResult | null>(null)
  const [customGarments, setCustomGarments] = useState<Garment[]>([])
  const [cameraOpen, setCameraOpen] = useState(false)
  const [chemistryTarget, setChemistryTarget] = useState<ChemistryId | undefined>()
  const [garmentColors, setGarmentColors] = useState<Record<string, ColorOption>>({})
  const [customColorDrafts, setCustomColorDrafts] = useState<Record<string, ColorOption>>({})
  const [openColorPickers, setOpenColorPickers] = useState<Record<string, boolean>>({})
  const [capacityWarning, setCapacityWarning] = useState(false)

  const automation = useMemo(() => laundryAutomationPlan(load, logicRules, load.map(garment => history[garmentWashHistoryKey(garment)] ?? 0)), [load, logicRules, history])
  const automationBlocked = automationEnabled && automation.blockers.length > 0
  useEffect(() => {
    if (!automationEnabled || !load.length || processing || cycleResult || stage === 4) return
    setWash(current => ({ ...current, ...automation.wash }))
    if (automation.dryMethod) {
      const method = automation.dryMethod
      setDryChoices(Object.fromEntries(load.map((_, index) => [index, { method }])))
    }
    if (automation.dryerHeat) setDryerHeat(automation.dryerHeat)
  }, [automationEnabled, automation, load.length, processing, cycleResult, stage])

  useEffect(() => {
    const savedNote = localStorage.getItem('laundry-lab-note')
    if (savedNote) setNote(savedNote)
    const savedEntries = localStorage.getItem('laundry-lab-journal')
    if (savedEntries) { try { setJournalEntries(JSON.parse(savedEntries)) } catch {} }
    const savedGarments = localStorage.getItem('laundry-lab-wardrobe')
    if (savedGarments) { try { setCustomGarments(JSON.parse(savedGarments)) } catch {} }
  }, [])
  const go = (next: number) => {
    if (stage === 1 && next === 2 && needsCapacityConfirmation(load.length)) {
      setCapacityWarning(true)
      return
    }
    setStage(next)
    if (next === 1) setCareLabelOpen(false)
  }
  const openHome = () => { setView('home'); setJournalOpen(false) }
  const openLabelLab = () => { setView('labels'); setStage(0); setJournalOpen(false) }
  const openMaterialsLab = () => { setOpenCreate(false); setChemistryTarget(undefined); setView('materials'); setJournalOpen(false) }
  const editLaundryLogic = () => { setOpenCreate(true); setChemistryTarget(undefined); setView('materials'); setJournalOpen(false) }
  const openLaundryLab = () => { setView('simulation'); setStage(1); setCareLabelOpen(false) }
  const applyLaundryLogic = () => {
    if (!logicRules.length || !logicRules.every(scratchRuleComplete)) return
    setAutomationEnabled(true)
    openLaundryLab()
  }
  const explainLaundryResult = (text: string, fabric = '') => {
    setChemistryTarget(materialForOutcome(text, fabric))
    setView('materials')
    window.setTimeout(() => document.getElementById('fabric-chemistry')?.scrollIntoView({ behavior: 'smooth' }), 0)
  }
  const addMaterialObservation = (material: string, observation: string, key?: string) => {
    const current = journalEntries
    const previous = key ? current.find(entry => entry.id === key) : undefined
    const entry: JournalEntry = {
      id: key || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      entryNumber: previous?.entryNumber || current.length + 1,
      source: 'fab',
      items: [],
      outcomes: [{ name: material, text: observation }],
      note: '',
    }
    const updated = previous ? current.map(item => item.id === entry.id ? entry : item) : [entry, ...current]
    localStorage.setItem('laundry-lab-journal', JSON.stringify(updated))
    setJournalEntries(updated)
  }
  const getDryChoice = (i: number): DryChoice => dryChoices[i] ?? { method: 'dryer' }
  const setDryItem = (i: number, patch: Partial<DryChoice>) => setDryChoices(c => ({ ...c, [i]: { ...getDryChoice(i), ...patch } }))
  const dryerLoad = load.filter((_, i) => getDryChoice(i).method === 'dryer')
  const hangLoad = load.filter((_, i) => getDryChoice(i).method === 'hang')
  const add = (g: Garment) => setLoad(l => [...l, g])
  const saveCustomGarment = (garment: Garment) => {
    const updated = [garment, ...customGarments]
    setCustomGarments(updated)
    setSelected(garment)
    setCameraOpen(false)
    try { localStorage.setItem('laundry-lab-wardrobe', JSON.stringify(updated)) } catch {}
  }
  const getWashResults = () => {
    const messages: string[] = []
    const colorWash = evaluateColorWash(load, history, wash.Temperature)
    const variations: Record<number, string> = { ...colorWash.variations }
    messages.push(...colorWash.messages)

    setRunOutcomes(variations)
    const woolItems = load.filter(g => g.id === 'sweater')
    if (['Normal', 'Heavy'].includes(wash.Cycle)) {
      woolItems.forEach(g => {
        if (wash.Temperature === 'Cold') messages.push(`${g.name} shrunk slightly.`)
        if (wash.Temperature === 'Warm') messages.push(`${g.name} shrunk a little and feels stiffer.`)
        if (wash.Temperature === 'Hot') messages.push(`${g.name} shrunk noticeably and feels dense.`)
      })
    }

    if (wash.Cycle === 'Heavy') {
      load.filter(g => ['sweater', 'blouse'].includes(g.id)).forEach(g => {
        messages.push(`${g.name} came out with a stretched seam — the heavy cycle was rough on it.`)
      })
    }

    const towel = load.find(g => g.id === 'towel')
    const athleticItem = load.find(g => ['leggings', 'sports-bra'].includes(g.id))
    if (towel && athleticItem) messages.push(`${athleticItem.name} picked up lint from ${lowercaseItemName(towel.name)} and clung to it with static.`)

    if (wash.Temperature === 'Hot') {
      load.filter(g => isFadeProneColor(g.color)).forEach(g => {
        messages.push(`${g.name} looks a shade lighter — hot water can fade ${lowercaseItemName(g.color)} fabric over time.`)
      })
    }

    return messages.length ? messages : ['Nothing remarkable happened. The load came out clean, with no visible changes.']
  }
  const getDryResults = () => {
    const messages: string[] = []
    load.forEach((g, i) => {
      const choice = getDryChoice(i)
      if (g.id === 'sweater' && choice.method === 'dryer' && ['Medium heat', 'High heat'].includes(dryerHeat)) {
        const hadAlreadyShrunk = ['Normal', 'Heavy'].includes(wash.Cycle)
        messages.push(`${g.name} shrank${hadAlreadyShrunk ? ' further' : ''} in the dryer — wool rarely recovers once this happens.`)
      }
    })
    if (messages.length) return messages
    if (dryerLoad.length === 0) return ['Everything air dried fine on the rack, just took a while longer.']
    return ['Everything dried evenly with no issues.']
  }
  const finishLoad = () => {
    setHistory(h => load.reduce((counts, g) => {
      const key = garmentWashHistoryKey(g)
      return { ...counts, [key]: (counts[key] || 0) + 1 }
    }, h))
    go(4)
  }
  useEffect(() => {
    if (!processing) return
    const timer = window.setTimeout(() => {
      if (processing === 'washing') setCycleResult({ kind: 'wash', messages: getWashResults() })
      else setCycleResult({ kind: 'dry', messages: getDryResults() })
      setProcessing(null)
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [processing])
  const toggleCareLabel = (g: Garment) => {
    if (careLabelOpen && selected.id === g.id) setCareLabelOpen(false)
    else { setSelected(g); setCareLabelOpen(true) }
  }
  const outcome = (g: Garment, i: number) => {
    const choice = getDryChoice(i)
    const appliedHeat = choice.method === 'hang' ? 'Hang dry' : dryerHeat
    if (g.id === 'sweater' && (wash.Temperature !== 'Cold' || wash.Cycle === 'Normal' || !['No heat', 'Hang dry'].includes(appliedHeat))) return "Fibers tightened from heat or agitation; it is smaller and denser."
    if (g.id === 'blouse' && (wash.Temperature === 'Hot' || wash.Cycle === 'Normal')) return "Heat and agitation softened the silk's smooth texture and sheen."
    if (g.id === 'leggings' && ['Medium heat', 'High heat'].includes(appliedHeat)) return "Dryer heat weakened the elastic fibers; stretch recovery is reduced."
    if (g.id === 'jeans' && /indigo/i.test(g.color) && wash.Temperature === 'Hot') return "More indigo dye released, leaving the denim slightly more faded."
    if (wash.Temperature === 'Hot' && isFadeProneColor(g.color)) return `${g.color} color looks slightly less saturated after the hot wash.`
    if (wash.Temperature === 'Warm' && isFadeProneColor(g.color)) return `${g.color} color held up, but cooler water would better protect the dye next time.`
    return "Color, shape, and texture held steady through this cycle."
  }
  const pageTitle = ['Read the care label first', 'Build a thoughtful load', 'Choose the wash', 'Choose how to dry', 'Notice what changed'][stage]
  const caption = ['', '', 'Set the temperature, cycle, and spin for the load you built.', 'Clothes washed together do not always need to dry the same way.', 'Jot down notes as evidence for your next load.'][stage]
  const loaded = load.length > 0
  const currentLesson = careLessons.find(l => l.id === activeLesson)!

  if (view === 'home') return <main className="home-page">
    <header className="home-topbar">
      <a className="brand" onClick={openHome}><span className="brand-mark"><Image width={900} height={750} src={tshirtIcon} alt="" /></span> Laundry Lab</a>
      <p>Learn the label. Test the load.</p>
    </header>
    <section className="home-hero">
      <p className="eyebrow">A practical laundry field guide</p>
      <h1>What would you like to explore?</h1>
      <p className="home-intro">Start with the symbols stitched into your clothes, or put your choices to the test in a complete wash-and-dry simulation.</p>
      <div className="lab-choices">
        <button className="lab-choice label-choice" onClick={openLabelLab}>
          <span className="choice-number">01 / Click &amp; Learn</span>
          <span className="choice-visual label-visual" aria-hidden="true">
            <CareSymbol type="wash" dots={1} />
            <CareSymbol type="tumble" dots={2} />
            <CareSymbol type="iron" dots={1} />
          </span>
          <span className="choice-copy">
            <strong>Label Lab</strong>
            <span>Click through care symbols and learn how to read washing, drying, and ironing instructions.</span>
          </span>
          <span className="choice-action">Study care labels <b>→</b></span>
        </button>
        <button className="lab-choice materials-choice" onClick={openMaterialsLab}>
          <span className="choice-number">02 / Explore</span>
          <span className="choice-visual materials-visual" aria-hidden="true"><Image width={900} height={750} src={cottonTexture} alt="" /><Image width={900} height={750} src={woolTexture} alt="" /><Image width={900} height={750} src={denimTexture} alt="" /></span>
          <span className="choice-copy"><strong>Fab Lab</strong><span>Explore real fabric textures and discover how different materials respond to water, heat, stretching, and dye.</span></span>
          <span className="choice-action">Explore materials <b>→</b></span>
        </button>
        <button className="lab-choice laundry-choice" onClick={openLaundryLab}>
          <span className="choice-number">03 / Simulate</span>
          <span className="choice-visual laundry-visual" aria-hidden="true">
            {[garments[0], garments[1], garments[2]].map(garment => <GarmentShape key={garment.id} garment={garment} small />)}
          </span>
          <span className="choice-copy">
            <strong>Laundry Lab</strong>
            <span>Build a load, choose washer and dryer settings, then observe what happens to every garment.</span>
          </span>
          <span className="choice-action">Run a load <b>→</b></span>
        </button>
      </div>
    </section>
    <footer className="home-footer"><span>Made for first loads, shared laundry rooms, and curious minds.</span><span>US care symbols</span></footer>
  </main>

  if (view === 'materials') return <><MaterialsLab onHome={openHome} onLabelLab={openLabelLab} onLaundryLab={openLaundryLab} onJournal={addMaterialObservation} initialMaterialId={chemistryTarget} onReturnToResults={chemistryTarget ? () => setView('simulation') : undefined} onOpenNotebook={() => setJournalOpen(true)} logicRules={logicRules} onLogicRulesChange={setLogicRules} onApplyLogic={applyLaundryLogic} laundryLoadNames={load.map(garment => garment.name)} startInCreate={openCreate} />{journalOpen && <JournalSidebar entries={journalEntries} onClose={() => setJournalOpen(false)} initialSource="fab" />}</>

  return <main data-step={`0${stage + 1}`}>
    <header className="topbar"><a className="brand" onClick={openHome}><span className="brand-mark"><Image width={900} height={750} src={tshirtIcon} alt="" /></span> Laundry Lab</a>{view === 'labels'
      ? <nav className="lab-switcher" aria-label="Labs"><button className="step active" onClick={openLabelLab}><b>01</b><span>Label Lab</span></button><button className="step" onClick={openMaterialsLab}><b>02</b><span>Fab Lab</span></button><button className="step" onClick={openLaundryLab}><b>03</b><span>Laundry Lab</span></button></nav>
      : <nav className="simulation-progress" aria-label="Simulation progress" style={{ '--progress': `${((stage - 1) / (simulationStages.length - 1)) * 100}%` } as React.CSSProperties}>{simulationStages.map((name, i) => { const stageNumber = i + 1; return <button key={name} disabled={stageNumber > stage} onClick={() => go(stageNumber)} className={`progress-step ${stageNumber === stage ? 'active' : ''} ${stageNumber < stage ? 'done' : ''}`}><i aria-hidden="true" /><span>{name}</span></button> })}</nav>}
      <div className="topbar-actions">{view === 'simulation' && <><button className="utility-button journal-btn" aria-label="Open laundry journal" title="Laundry journal" onClick={() => setJournalOpen(j => !j)}><UtilityIcon name="journal" /></button><button className="utility-button" aria-label="Reset simulation" title="Reset simulation" onClick={() => { setAutomationEnabled(false); setStage(1); setLoad([]); setWash({ Temperature: 'Cold', Cycle: 'Normal', Spin: 'Medium' }); setDryChoices({}); setDryerHeat('Low heat'); setSaved(false); setHistory({}); setRunOutcomes({}); setCareLabelOpen(false); setCycleResult(null); setNote(''); setJournalEntries([]); setJournalOpen(false); setCustomGarments([]); setSelected(garments[0]); setGarmentColors(colors => Object.fromEntries(Object.entries(colors).filter(([id]) => !id.startsWith('custom-')))); localStorage.removeItem('laundry-lab-note'); localStorage.removeItem('laundry-lab-journal'); localStorage.removeItem('laundry-lab-wardrobe') }}><UtilityIcon name="reset" /></button></>}<button className={`utility-button home-link ${view === 'labels' ? 'label-home-link' : ''}`} aria-label="Go home" title="Home" onClick={openHome}><UtilityIcon name="home" /></button></div></header>
    <section key={`${view}-${stage}`} className="page-head" data-step={`0${stage + 1}`}><p className="eyebrow">{view === 'labels' ? 'Label Lab · Learn' : `Step ${stage} · ${stage === 4 ? 'Observe' : 'Explore'}`}</p><h1>{pageTitle}</h1>{caption && <p>{caption}</p>}</section>
    {view === 'simulation' && stage < 4 && <section className="mx-auto mb-6 w-[calc(100%-30px)] max-w-[1240px] rounded-2xl border border-[#c9bdd7] bg-[#f4eef7] p-5 text-[#302646] sm:w-[calc(100%-80px)]" aria-label="Fab Lab automation">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="m-0 text-base font-semibold">{automationEnabled ? 'Your Fab Lab blocks are in control' : 'Automate this load with Fab Lab blocks'}</h2><p className="mb-0 mt-2 text-xs leading-6 text-[#645b78]">{automationEnabled ? 'Only settings named in matching blocks are locked. Purple controls are set by blocks; every other setting is still your choice.' : 'Build your blocks once, then apply them to the clothes in this basket.'}</p></div><div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-xl border border-[#b9abd0] px-4 text-xs font-semibold" disabled={processing !== null} onClick={editLaundryLogic}>{logicRules.length ? 'Edit blocks' : 'Build blocks'}</button>{logicRules.length > 0 && <button className="min-h-11 rounded-xl border border-[#b9abd0] bg-white px-4 text-xs font-semibold disabled:opacity-40" disabled={processing !== null || (!automationEnabled && !logicRules.every(scratchRuleComplete))} onClick={() => setAutomationEnabled(enabled => !enabled)}>{automationEnabled ? 'Use manual controls' : 'Enable my blocks'}</button>}</div></div>
      {automationEnabled && load.length > 0 && <div className="mt-4 border-t border-[#ded3e9] pt-3"><p className="mb-2 text-xs font-semibold">{Object.entries(automation.locks).length ? Object.entries(automation.locks).map(([setting, value]) => `${setting === 'dryMethod' ? 'Drying method' : setting === 'dryerHeat' ? 'Dryer heat' : setting}: ${value === 'hang' ? 'Hang dry' : value === 'dryer' ? 'Dryer' : value}`).join(' · ') : 'No setting blocks matched. All controls are manual.'}</p>{automation.blockers.map(message => <p role="alert" key={message} className="mb-2 text-xs font-semibold leading-6 text-[#8b3e4f]">{message}</p>)}{automation.result.warnings.map(message => <p key={message} className="mb-2 text-xs leading-6 text-[#805b37]">{message}</p>)}<details className="text-xs"><summary className="cursor-pointer py-2 font-semibold">Which blocks applied?</summary>{automation.result.traces.map(trace => <p key={trace.ruleId} className="leading-6">{trace.name}: {trace.matched ? 'matched' : 'not matched'}. {trace.explanation}</p>)}</details></div>}
    </section>}

    {stage === 0 && <section className="care-study">
      <LabelPractice />
      <div className="decoder"><div className="decoder-head"><p className="eyebrow">01 / US fabric care guide</p><h2>Learn the base icon first.</h2></div><div className="foundation-grid">{careLessons.map(lesson => <button className={activeLesson === lesson.id ? 'lesson-active' : ''} onClick={() => setActiveLesson(lesson.id)} key={lesson.id}><CareSymbol type={lesson.id} /><span>{lesson.title}</span></button>)}</div><div className={`modifier-heading ${activeLesson === 'iron' ? 'iron-heading' : ''}`}><p className="eyebrow">02 / then read the added marks</p></div><div className="decoder-body"><div className={`modifier-board ${activeLesson === 'iron' ? 'iron-guide' : ''} ${activeLesson === 'tumble' ? 'tumble-guide' : ''} ${activeLesson === 'dry' ? 'natural-dry-guide' : ''}`}>{activeLesson === 'tumble' ? <><section className="tumble-section"><p>Heat setting</p><div><CareSymbol type="tumble" noHeat/><strong>No heat</strong><small>Dry without heat</small></div><div><CareSymbol type="tumble" dots={1}/><strong>Low</strong><small>Low heat</small></div><div><CareSymbol type="tumble" dots={2}/><strong>Medium</strong><small>Medium heat</small></div><div><CareSymbol type="tumble" dots={3}/><strong>High</strong><small>High heat</small></div><div><CareSymbol type="tumble"/><strong>Any heat</strong><small>Any heat setting</small></div></section><section className="tumble-section"><p>Cycle</p><div><CareSymbol type="tumble"/><strong>Normal</strong><small>Normal cycle</small></div><div><CareSymbol type="tumble" bars={1}/><strong>Permanent press</strong><small>Reduced wrinkles</small></div><div><CareSymbol type="tumble" bars={2}/><strong>Delicate / gentle</strong><small>Lower agitation</small></div></section><section className="tumble-section"><p>Other</p><div><CareSymbol type="tumble" crossed/><strong>Do not tumble dry</strong><small>Use an air-dry method</small></div></section></> : activeLesson === 'dry' ? <><div><CareSymbol type="dry" dryMode="line"/><strong>Line dry / hang to dry</strong><small>Hang from a line or hanger</small></div><div><CareSymbol type="dry" dryMode="drip"/><strong>Drip dry</strong><small>Hang while still wet</small></div><div><CareSymbol type="dry" dryMode="flat"/><strong>Dry flat</strong><small>Lay flat to retain shape</small></div><div><CareSymbol type="dry" dryMode="shade"/><strong>Dry in the shade</strong><small>Keep out of direct sunlight</small></div><div><CareSymbol type="dry" dryMode="no-dry"/><strong>Do not dry</strong><small>Do not use a drying method</small></div><div><CareSymbol type="dry" dryMode="no-wring"/><strong>Do not wring</strong><small>Press water out gently</small></div></> : activeLesson === 'iron' ? <><div><CareSymbol type="iron" dots={1}/><strong>Low</strong><small>Low heat</small></div><div><CareSymbol type="iron" dots={2}/><strong>Medium</strong><small>Medium heat</small></div><div><CareSymbol type="iron" dots={3}/><strong>High</strong><small>High heat</small></div><div><CareSymbol type="iron" noSteam/><strong>No steam</strong><small>Do not use steam</small></div><div><CareSymbol type="iron" crossed/><strong>Do not iron</strong><small>Do not use an iron</small></div></> : activeLesson === 'dryclean' ? <><div><CareSymbol type="dryclean"/><strong>Dry clean</strong><small>Professional textile care</small></div><div><CareSymbol type="dryclean" crossed/><strong>Do not dry clean</strong><small>Do not dry clean</small></div></> : activeLesson === 'bleach' ? <><div><CareSymbol type="bleach"/><strong>Any bleach</strong><small>Bleach when needed</small></div><div><CareSymbol type="bleach" bleachLines/><strong>Only</strong><small>Non-chlorine bleach</small></div><div><CareSymbol type="bleach" crossed/><strong>Do not bleach</strong><small>Do not use bleach</small></div></> : <><div><CareSymbol type="wash" dots={1}/><strong>Dots</strong><small>1 cool · 2 warm · 3 hot</small></div><div><CareSymbol type="wash" dots={1} bars={2}/><strong>Bars</strong><small>More bars = gentler cycle</small></div><div><CareSymbol type="wash" crossed/><strong>Cross</strong><small>Do not use that care method</small></div></>}</div><article className="decoder-detail"><CareSymbol type={activeLesson} dots={activeLesson === 'iron' || activeLesson === 'wash' ? 1 : 0} /><div><p className="eyebrow">{currentLesson.rule}</p><h3>{currentLesson.title}</h3><p>{currentLesson.detail}</p><ul>{currentLesson.examples.map(example => <li key={example}>{example}</li>)}</ul></div></article></div></div>
    </section>}

    {stage === 1 && <section className="build-layout">
      <div className="wardrobe">
        <div className="wardrobe-heading"><div className="section-heading"><h2 style={{ color: 'var(--sage)' }}>Wardrobe</h2><span>Choose, compare, repeat</span></div><button className="add-clothing-button" onClick={() => setCameraOpen(true)}><CameraIcon /><span>Add your own clothes</span></button></div>
        <div className="garment-grid">{[...customGarments, ...garments].map(g => {
          const chosenColor = garmentColors[g.id] || optionsForGarment(g)[0]
          const customColor = customColorDrafts[g.id] || { name: '', tone: '#9a91c3' }
          const garment = g.photo ? g : coloredGarment(g, chosenColor)
          const washCount = history[garmentWashHistoryKey(garment)] || 0
          return <article key={g.id} className={`garment-card ${careLabelOpen && selected.id === garment.id ? 'selected' : ''}`}>
            <GarmentShape garment={garment} />
            <div><h3>{garment.name}</h3><p>{garment.fabric}</p><p className="wash-count">{washCount} {washCount === 1 ? 'wash' : 'washes'}</p></div>
            {!g.photo && <div className="garment-color-control">
              <div className="garment-color-row"><span className="current-garment-color"><i style={{ background: chosenColor.tone }} aria-hidden="true" />{chosenColor.name}</span><button type="button" className="change-color-button" aria-expanded={Boolean(openColorPickers[g.id])} aria-controls={`colors-${g.id}`} onClick={() => setOpenColorPickers(current => ({ ...current, [g.id]: !current[g.id] }))}>Change color</button></div>
              {openColorPickers[g.id] && <div id={`colors-${g.id}`} className="color-picker" role="group" aria-label={`Choose a color for ${g.kind}`}><span>Color</span><div>{optionsForGarment(g).map(option => <button key={option.name} type="button" className={chosenColor.name === option.name ? 'chosen' : ''} onClick={() => setGarmentColors(colors => ({ ...colors, [g.id]: option }))} aria-pressed={chosenColor.name === option.name}><i style={{ background: option.tone }} aria-hidden="true" />{option.name}</button>)}
              <details className="custom-color-details"><summary>More colors…</summary><div className="custom-color-fields"><label>Color swatch<input type="color" value={customColor.tone} onChange={event => setCustomColorDrafts(drafts => ({ ...drafts, [g.id]: { ...customColor, tone: event.target.value } }))} /></label><label>Color name<input value={customColor.name} onChange={event => setCustomColorDrafts(drafts => ({ ...drafts, [g.id]: { ...customColor, name: event.target.value } }))} placeholder="e.g. Cobalt blue" /></label><button type="button" disabled={!customColor.name.trim()} onClick={() => setGarmentColors(colors => ({ ...colors, [g.id]: { name: customColor.name.trim(), tone: customColor.tone } }))}>Use this color</button></div></details></div></div>}
            </div>}
            <button onClick={() => add(garment)}>Add <span>+</span></button>
            <button className="show-label" onClick={() => toggleCareLabel(garment)}>{careLabelOpen && selected.id === garment.id ? 'Hide care label' : 'Show care label'}</button>
          </article>
        })}</div>
      </div>
      <div className="basket-column">
        <aside className="basket">
          <div className="section-heading"><h2>Basket</h2><span>{load.length} item{load.length !== 1 ? 's' : ''}</span></div>
          {!loaded ? <div className="empty">Your basket is waiting.<br />Add clothing to begin.</div> : <div className="basket-items">{load.map((g, i) => <div className="basket-item" key={`${g.id}-${i}`}><GarmentShape garment={g} small /><span>{g.name}</span><button aria-label={`Remove ${g.name}`} onClick={() => setLoad(l => l.filter((_, n) => n !== i))}>×</button></div>)}</div>}
          <button disabled={!loaded || automationBlocked} className="primary full" onClick={() => go(2)}>Move load to washer <span>→</span></button>
        </aside>
        {careLabelOpen && <aside className="inspector">
          <p className="eyebrow">Selected garment</p>
          <div className="inspect-top"><GarmentShape garment={selected} /><div><h2>{selected.name}</h2><p>{selected.color}</p></div></div>
          <CareLabel garment={selected} compact />
        </aside>}
      </div>
    </section>}

    {stage === 2 && <section className="machine-layout"><Appliance type="Washer" load={load} display={`${wash.Temperature} · ${wash.Cycle}`} /><div className="controls-panel"><p className="eyebrow">Washer controls</p>{Object.entries(washOptions).map(([group, opts]) => {
      const lock = automationEnabled ? automation.locks[group as keyof typeof automation.wash] : undefined
      return <fieldset key={group} disabled={Boolean(lock)} className={lock ? 'block-locked-setting' : ''}><legend>{group}</legend>{lock && <p className="block-lock-label">Locked by block · {lock}</p>}<div className="option-row">{opts.map(opt => <button key={opt} aria-pressed={wash[group as keyof typeof wash] === opt} className={wash[group as keyof typeof wash] === opt ? 'chosen' : ''} onClick={() => setWash(s => ({ ...s, [group]: opt }))}>{opt}</button>)}</div></fieldset>
    })}<div className="action-row"><button className="secondary" onClick={() => go(1)}>← Back</button><button className="primary" disabled={!loaded || processing !== null || automationBlocked} onClick={() => setProcessing('washing')}>Start wash <span>→</span></button></div></div></section>}

    {stage === 3 && <section className="machine-layout dry-stage">
      <div className="dry-visuals">
        {dryerLoad.length > 0 && <Appliance type="Dryer" load={dryerLoad} display={dryerHeat} />}
        {hangLoad.length > 0 && <DryingRack load={hangLoad} />}
      </div>
      <div className="controls-panel">
        <p className="eyebrow">Drying method per item</p>
        <div className="dry-item-list">{load.map((g, i) => {
          const choice = getDryChoice(i)
          return <div className="dry-item-row" key={`${g.id}-${i}`}>
            <div className="dry-item-top">
              <GarmentShape garment={g} small />
              <span className="dry-item-name">{g.name}{automationEnabled && automation.dryMethod && <small className="block-lock-label block">Method locked by block</small>}</span>
              <div className={`method-toggle ${automationEnabled && automation.dryMethod ? 'block-locked-setting' : ''}`}>
                <button disabled={automationEnabled && Boolean(automation.dryMethod)} className={choice.method === 'dryer' ? 'chosen' : ''} onClick={() => setDryItem(i, { method: 'dryer' })}>Dryer</button>
                <button disabled={automationEnabled && Boolean(automation.dryMethod)} className={choice.method === 'hang' ? 'chosen' : ''} onClick={() => setDryItem(i, { method: 'hang' })}>Hang dry</button>
              </div>
            </div>
          </div>
        })}</div>
        {dryerLoad.length > 0 && <fieldset className={`shared-heat-control ${automationEnabled && automation.dryerHeat ? 'block-locked-setting' : ''}`} disabled={automationEnabled && Boolean(automation.dryerHeat)}><legend>Dryer heat · whole load</legend>{automationEnabled && automation.dryerHeat && <p className="block-lock-label">Locked by block · {automation.dryerHeat}</p>}<p>Choose one heat setting for every item placed in the dryer.</p><div className="option-row">{heatOptions.map(heat => <button key={heat} className={dryerHeat === heat ? 'chosen' : ''} onClick={() => setDryerHeat(heat)}>{heat}</button>)}</div></fieldset>}
        <p className="reminder">Each piece can use the dryer or hang dry. The dryer uses one heat setting for the whole load.</p>
        <div className="action-row"><button className="secondary" onClick={() => go(2)}>← Back</button><button className="primary" disabled={!loaded || processing !== null || automationBlocked} onClick={() => setProcessing('drying')}>Start drying <span>→</span></button></div>
      </div>
    </section>}

    {stage === 4 && <section className="results-layout"><div className="outcomes"><div className="section-heading"><h2 style={{ color: 'var(--muted)' }}>Load outcomes</h2><span>{load.length} garment{load.length !== 1 ? 's' : ''}</span></div>{loaded ? load.map((g, i) => <article className="outcome" key={`${g.id}${i}`}><GarmentShape garment={g} small /><div><div className="outcome-name-row"><h3 style={{ color: 'var(--muted)' }}>{lowercaseItemName(g.name)}</h3><small>Wash count: {history[garmentWashHistoryKey(g)] || 0}</small></div><div className="outcome-body"><span className="outcome-label">Outcome</span><p>{runOutcomes[i] || outcome(g, i)}</p><button className="chem-why-link" onClick={() => explainLaundryResult(runOutcomes[i] || outcome(g, i), g.fabric)}>Why did that happen?</button></div></div></article>) : <div className="empty">No load was run. Build a load to see observations.</div>}</div><aside className="journal"><p className="eyebrow">Laundry journal</p><h2>What did you notice?</h2><p>What would you keep or change next time?</p><textarea value={note} onChange={e => { setNote(e.target.value); setSaved(false) }} placeholder="I noticed that…" /><button className="primary full" onClick={() => {
  localStorage.setItem('laundry-lab-note', note)
  const entry: JournalEntry = {
    id: Date.now().toString(),
    entryNumber: journalEntries.length + 1,
    source: 'laundry',
    items: load.map(g => ({ name: g.name, tone: g.tone })),
    outcomes: load.map((g, i) => ({ name: g.name, text: runOutcomes[i] || outcome(g, i) })),
    note,
  }
  const updated = [entry, ...journalEntries]
  setJournalEntries(updated)
  localStorage.setItem('laundry-lab-journal', JSON.stringify(updated))
  setSaved(true)
}}>Save observation</button>{saved && <p className="saved">✓ Saved on this device</p>}<button className="secondary full" onClick={() => { setLoad([]); setRunOutcomes({}); go(1) }}>Build another load <span>→</span></button></aside></section>}

    {stage === 0 && <div className="footer-action label-actions"><button className="primary" onClick={openMaterialsLab}>Explore Fab Lab <span>→</span></button></div>}
    {processing && <div className={`process-screen ${processing}`} role="status" aria-live="assertive">
      <div className="process-card">
        <p className="eyebrow">{processing === 'washing' ? 'Wash cycle in progress' : 'Dry cycle in progress'}</p>
        <div className="process-machine" aria-hidden="true">
          <div className="process-drum">
            {[garments[0], garments[1], garments[2]].map((garment, i) => <GarmentShape key={garment.id} garment={garment} small />)}
          </div>
          <span className="process-light" />
        </div>
        <h2>{processing === 'washing' ? 'Washing…' : 'Drying…'}</h2>
        <p>{processing === 'washing' ? 'Water, detergent, and motion are working through the load.' : 'Heat and airflow are finishing the load.'}</p>
        <div className="process-progress" aria-hidden="true"><span /></div>
      </div>
    </div>}
    {cycleResult && <div className="cycle-result-screen" role="dialog" aria-modal="true" aria-labelledby="cycle-result-title">
      <div className="cycle-result-card">
        <p className="eyebrow">{cycleResult.kind === 'wash' ? 'Cycle checkpoint · 01' : 'Cycle checkpoint · 02'}</p>
        <h2 id="cycle-result-title">{cycleResult.kind === 'wash' ? 'Wash results' : 'Dry results'}</h2>
        <div className="cycle-result-list">{cycleResult.messages.map((message, i) => <div className="chem-cycle-result" key={i}><p><span aria-hidden="true">{i + 1}</span>{message}</p><button className="chem-why-link" onClick={() => explainLaundryResult(message, load.find(g => message.includes(g.name))?.fabric)}>Why did that happen?</button></div>)}</div>
        <button className="primary full" onClick={() => {
          if (cycleResult.kind === 'wash') {
            setCycleResult(null)
            go(3)
          } else {
            setCycleResult(null)
            finishLoad()
          }
        }}>{cycleResult.kind === 'wash' ? 'Continue to drying' : 'See total outcome'} <span>→</span></button>
      </div>
    </div>}
    {journalOpen && <JournalSidebar entries={journalEntries} onClose={() => setJournalOpen(false)} />}
    {cameraOpen && <AddClothingModal onClose={() => setCameraOpen(false)} onSave={saveCustomGarment} />}
    {capacityWarning && <CapacityWarning onCancel={() => setCapacityWarning(false)} onProceed={() => { setCapacityWarning(false); setStage(2) }} />}
  </main>
}
