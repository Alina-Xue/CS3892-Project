import { useEffect, useMemo, useState } from 'react'
import usCareReference from './assets/us-care-reference-new-1.png'
import usCareQuickReference from './assets/us-care-reference-new-2.png'

type Garment = {
  id: string; name: string; kind: string; fabric: string; color: string; washes: number
  wash: string; dry: string; tone: string; symbol: string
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
]

const stageNames = ['Care labels', 'Build load', 'Wash', 'Dry', 'Observe']
const washOptions = { Temperature: ['Cold', 'Warm', 'Hot'], Cycle: ['Normal', 'Delicate', 'Hand wash'], Spin: ['Low', 'Medium', 'High'] }
const dryOptions = ['No heat', 'Low heat', 'Medium heat', 'High heat', 'Hang dry', 'Dry flat']

type CareMark = 'wash' | 'bleach' | 'tumble' | 'dry' | 'iron' | 'dryclean'
const careLessons: { id: CareMark; title: string; rule: string; detail: string; examples: string[] }[] = [
  { id: 'wash', title: 'Machine wash', rule: 'Tub = wash temperature + cycle', detail: 'American labels use the tub for machine washing. Dots indicate temperature; bars below the tub lower the allowed agitation.', examples: ['• cool / cold · •• warm · ••• hot', 'plain tub = normal cycle', 'one bar = permanent press · two bars = gentle', 'crossed tub = do not wash · hand in tub = hand wash'] },
  { id: 'bleach', title: 'Bleach', rule: 'Triangle = bleaching guidance', detail: 'The triangle says whether bleach is compatible with the garment and, if so, which kind to use.', examples: ['empty triangle = any bleach when needed', 'two diagonal lines = non-chlorine bleach only', 'crossed triangle = do not bleach'] },
  { id: 'tumble', title: 'Tumble dry', rule: 'Square + circle = dryer heat + cycle', detail: 'The circle inside a square is a clothes dryer. Dots are heat; bars under the symbol identify the dryer cycle.', examples: ['● no heat · ●● low · ●●● medium · ●●●● high', 'plain = normal · one bar = permanent press', 'two bars = gentle / delicate', 'crossed symbol = do not tumble dry'] },
  { id: 'dry', title: 'Natural dry', rule: 'Square = air-drying method', detail: 'A plain square gives an air-drying instruction instead of a tumble-dryer instruction.', examples: ['vertical line = line / hang to dry', 'three vertical lines = drip dry', 'horizontal line = dry flat', 'diagonal corner = dry in the shade · crossed = do not dry'] },
  { id: 'iron', title: 'Iron', rule: 'Iron + dots = maximum heat', detail: 'Dots set the highest safe soleplate temperature. Steam has its own prohibition mark.', examples: ['one dot = low · two = medium · three = high', 'crossed steam = do not steam', 'crossed iron = do not iron'] },
  { id: 'dryclean', title: 'Dry clean', rule: 'Circle = professional textile care', detail: 'A circle is a professional-cleaning instruction—not a home-washing setting. Letters give solvent guidance to the cleaner.', examples: ['plain circle = dry clean', 'P / F letters guide the cleaner', 'crossed circle = do not dry clean'] },
]

function CareSymbol({ type, crossed = false, dots = 0, bars = 0 }: { type: CareMark; crossed?: boolean; dots?: number; bars?: number }) {
  const line = { stroke: 'currentColor', strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return <svg className="care-symbol" viewBox="0 0 64 64" aria-hidden="true">
    {type === 'wash' && <><path {...line} d="M10 15h44l-4 33H14z"/><path {...line} d="M17 27c4-5 8 5 15 0s10-5 15 0"/>{Array.from({ length: dots || 1 }).map((_, i) => <circle key={i} cx={32 + (i - ((dots || 1) - 1) / 2) * 8} cy="39" r="2.5" fill="currentColor" />)}{Array.from({ length: bars }).map((_, i) => <path key={`bar-${i}`} {...line} d={`M17 ${53 + i * 5}h30`} />)}</>}
    {type === 'bleach' && <path {...line} d="M32 11 56 53H8z"/>}
    {type === 'tumble' && <><rect {...line} x="9" y="9" width="46" height="46"/><circle {...line} cx="32" cy="32" r="14"/>{Array.from({ length: dots || 1 }).map((_, i) => <circle key={i} cx={32 + (i - ((dots || 1) - 1) / 2) * 8} cy="32" r="2.5" fill="currentColor" />)}</>}
    {type === 'dry' && <><rect {...line} x="9" y="9" width="46" height="46"/><path {...line} d="M32 18v28"/><path {...line} d="M26 40 32 46l6-6"/></>}
    {type === 'iron' && <><path {...line} d="M12 43c0-10 4-19 11-23h23c4 3 6 8 6 15v8z"/><path {...line} d="M12 43h43"/>{Array.from({ length: dots || 1 }).map((_, i) => <circle key={i} cx={32 + (i - ((dots || 1) - 1) / 2) * 8} cy="35" r="2.2" fill="currentColor" />)}</>}
    {type === 'dryclean' && <circle {...line} cx="32" cy="32" r="21"/>}
    {crossed && <><path {...line} d="m10 10 44 44"/><path {...line} d="M54 10 10 54"/></>}
  </svg>
}

function GarmentShape({ garment, small = false }: { garment: Garment; small?: boolean }) {
  return <div className={`garment-shape ${small ? 'small' : ''}`} style={{ '--tone': garment.tone } as React.CSSProperties}><span>{garment.symbol}</span></div>
}

function CareLabel({ garment }: { garment: Garment }) {
  return <div className="care-label">
    <p className="eyebrow">care label · {garment.kind}</p>
    <h3>{garment.fabric}</h3>
    <div className="symbol-row"><span title="Machine wash cold"><CareSymbol type="wash" /></span><span title="Tumble dry low"><CareSymbol type="tumble" dots={1} /></span><span title="Low heat iron"><CareSymbol type="iron" dots={1} /></span></div>
    <p><strong>Wash</strong>{garment.wash}</p><p><strong>Dry</strong>{garment.dry}</p>
  </div>
}

function Appliance({ type, load, display }: { type: 'Washer' | 'Dryer'; load: Garment[]; display: string }) {
  return <div className="appliance"><div className="appliance-top"><span>{type.toUpperCase()}</span><b>{display}</b><i></i></div><div className="door"><div className="door-glass">{load.slice(0, 5).map((g, i) => <GarmentShape key={`${g.id}${i}`} garment={g} small />)}</div></div><div className="appliance-foot"><span></span><span></span></div></div>
}

export default function App() {
  const [stage, setStage] = useState(0)
  const [selected, setSelected] = useState(garments[0])
  const [load, setLoad] = useState<Garment[]>([])
  const [wash, setWash] = useState({ Temperature: 'Cold', Cycle: 'Normal', Spin: 'Medium' })
  const [dry, setDry] = useState('Low heat')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [history, setHistory] = useState<Record<string, number>>({})
  const [activeLesson, setActiveLesson] = useState<CareMark>('wash')
  const [showReference, setShowReference] = useState(false)

  useEffect(() => { const savedNote = localStorage.getItem('laundry-lab-note'); if (savedNote) setNote(savedNote) }, [])
  const go = (next: number) => setStage(next)
  const add = (g: Garment) => { setLoad(l => [...l, g]); setSelected(g) }
  const outcome = (g: Garment) => {
    if (g.id === 'sweater' && (wash.Temperature !== 'Cold' || wash.Cycle === 'Normal' || !['No heat', 'Hang dry', 'Dry flat'].includes(dry))) return 'Fibers tightened from heat or agitation; it is smaller and denser.'
    if (g.id === 'blouse' && (wash.Temperature === 'Hot' || wash.Cycle === 'Normal')) return 'Heat and agitation softened the silk’s smooth texture and sheen.'
    if (g.id === 'leggings' && ['Medium heat', 'High heat'].includes(dry)) return 'Dryer heat weakened the elastic fibers; stretch recovery is reduced.'
    if (['hoodie', 'socks'].includes(g.id) && g.washes <= 1 && wash.Temperature !== 'Cold') return 'Some dye moved into the wash water because this item is new and deeply colored.'
    if (g.id === 'jeans' && wash.Temperature === 'Hot') return 'More indigo dye released, leaving the denim slightly more faded.'
    return 'Color, shape, and texture held steady through this cycle.'
  }
  const pageTitle = ['Read the care label first', 'Build a thoughtful load', 'Choose the wash', 'Choose how to dry', 'Notice what changed'][stage]
  const caption = ['Labels turn instructions into useful evidence. Start by comparing a few garments.', 'Fabric, color, wash history, and care instructions all belong in the decision.', 'Keep the care evidence close while you set temperature, cycle, and spin.', 'Clothes washed together do not always need to dry the same way.', 'There is no score here—just evidence for your next load.'][stage]
  const loaded = load.length > 0
  const preview = useMemo(() => load.slice(0, 5), [load])
  const currentLesson = careLessons.find(l => l.id === activeLesson)!

  return <main data-step={`0${stage + 1}`}>
    <header className="topbar"><a className="brand" onClick={() => go(0)}><span>♧</span> Laundry Lab</a><nav aria-label="Learning stages">{stageNames.map((name, i) => <button key={name} disabled={i > stage} onClick={() => go(i)} className={`step ${i === stage ? 'active' : ''} ${i < stage ? 'done' : ''}`}><b>{i < stage ? '✓' : i + 1}</b><span>{name}</span></button>)}</nav><button className="reset" onClick={() => { setStage(0); setLoad([]); setWash({ Temperature: 'Cold', Cycle: 'Normal', Spin: 'Medium' }); setDry('Low heat'); setSaved(false) }}>Reset</button></header>
    <section className="page-head" data-step={`0${stage + 1}`}><p className="eyebrow">Step {stage + 1} · {stage === 0 ? 'Learn' : stage === 4 ? 'Reflect' : 'Explore'}</p><h1>{pageTitle}</h1><p>{caption}</p></section>

    {stage === 0 && <section className="care-study">
      <aside className="label-readout"><div className="readout-head"><p className="eyebrow">01 / label reader</p><h2>Start with the whole label.</h2><p>Choose a garment, then decode the marks from left to right.</p></div><div className="selector">{garments.slice(0, 6).map(g => <button key={g.id} onClick={() => setSelected(g)} className={selected.id === g.id ? 'picked' : ''}><GarmentShape garment={g} small /><span>{g.kind}</span></button>)}</div><CareLabel garment={selected} /><p className="hint">A cross means “do not”. Dots and bars add the limit or gentleness level.</p></aside>
      <div className="decoder"><div className="decoder-head"><p className="eyebrow">01 / US fabric care guide</p><h2>Learn the base icon first.</h2><button className="reference-toggle" onClick={() => setShowReference(v => !v)}>{showReference ? 'Hide full chart' : 'View full US chart'} <span>↗</span></button></div><div className="foundation-grid">{careLessons.map(lesson => <button className={activeLesson === lesson.id ? 'lesson-active' : ''} onClick={() => setActiveLesson(lesson.id)} key={lesson.id}><CareSymbol type={lesson.id} /><span>{lesson.title}</span></button>)}</div><div className="modifier-heading"><p className="eyebrow">02 / then read the added marks</p><span>Dots, bars, and a cross change the base instruction.</span></div><div className="decoder-body"><div className="modifier-board"><div><CareSymbol type="wash" dots={1}/><strong>Dots</strong><small>1 cool · 2 warm · 3 hot</small></div><div><CareSymbol type="wash" dots={1} bars={2}/><strong>Bars</strong><small>More bars = gentler cycle</small></div><div><CareSymbol type="wash" crossed/><strong>Cross</strong><small>Do not use that care method</small></div></div><article className="decoder-detail"><CareSymbol type={activeLesson} dots={activeLesson === 'tumble' || activeLesson === 'iron' ? 1 : activeLesson === 'wash' ? 1 : 0} /><div><p className="eyebrow">{currentLesson.rule}</p><h3>{currentLesson.title}</h3><p>{currentLesson.detail}</p><ul>{currentLesson.examples.map(example => <li key={example}>{example}</li>)}</ul></div></article></div>{showReference && <div className="us-reference"><figure><img src={usCareQuickReference} alt="American fabric care language quick guide explaining dots, bars, and do not marks"/><figcaption>Quick read: more dots = more heat; more bars = gentler handling.</figcaption></figure><figure><img src={usCareReference} alt="American fabric care symbol guide showing washing, bleach, tumble dry, natural dry, iron, and dry clean symbols"/><figcaption>Full American Cleaning Institute fabric care symbol guide.</figcaption></figure></div>}</div>
    </section>}

    {stage === 1 && <section className="build-layout"><div className="wardrobe"><div className="section-heading"><h2>Wardrobe</h2><span>Choose, compare, repeat</span></div><div className="garment-grid">{garments.map(g => <article key={g.id} className={`garment-card ${selected.id === g.id ? 'selected' : ''}`} onClick={() => setSelected(g)}><GarmentShape garment={g} /><div><h3>{g.name}</h3><p>{g.fabric}</p></div><button onClick={e => { e.stopPropagation(); add(g) }}>Add <span>+</span></button></article>)}</div></div><aside className="basket"><div className="section-heading"><h2>Basket</h2><span>{load.length} item{load.length !== 1 ? 's' : ''}</span></div>{!loaded ? <div className="empty">Your basket is waiting.<br />Add clothing to begin.</div> : <div className="basket-items">{load.map((g, i) => <div className="basket-item" key={`${g.id}-${i}`}><GarmentShape garment={g} small /><span>{g.name}</span><button aria-label={`Remove ${g.name}`} onClick={() => setLoad(l => l.filter((_, n) => n !== i))}>×</button></div>)}</div>}<button disabled={!loaded} className="primary full" onClick={() => go(2)}>Move load to washer <span>→</span></button></aside><aside className="inspector"><p className="eyebrow">Selected garment</p><div className="inspect-top"><GarmentShape garment={selected} /><div><h2>{selected.name}</h2><p>{selected.color} · {selected.washes + (history[selected.id] || 0)} washes</p></div></div><CareLabel garment={selected} /><p className="dye-note">{selected.washes <= 1 && selected.tone.includes('#') ? 'Newer, deeply-colored garments can release dye.' : 'Its wash history helps you anticipate how it may behave.'}</p></aside></section>}

    {(stage === 2 || stage === 3) && <section className="machine-layout"><Appliance type={stage === 2 ? 'Washer' : 'Dryer'} load={preview} display={stage === 2 ? `${wash.Temperature} · ${wash.Cycle}` : dry} /><div className="controls-panel"><p className="eyebrow">{stage === 2 ? 'Washer controls' : 'Drying method'}</p>{stage === 2 ? <>{Object.entries(washOptions).map(([group, opts]) => <fieldset key={group}><legend>{group}</legend><div className="option-row">{opts.map(opt => <button key={opt} className={wash[group as keyof typeof wash] === opt ? 'chosen' : ''} onClick={() => setWash(s => ({ ...s, [group]: opt }))}>{opt}</button>)}</div></fieldset>)}</> : <><fieldset><legend>Select a method</legend><div className="option-grid">{dryOptions.map(opt => <button key={opt} className={dry === opt ? 'chosen' : ''} onClick={() => setDry(opt)}>{opt}</button>)}</div></fieldset><p className="reminder">One washed load may need more than one drying method.</p></>}<div className="compare"><div className="section-heading"><h3>Care evidence</h3><span>{load.length > 5 ? `+${load.length - 5} more` : ''}</span></div>{preview.map((g, i) => <div key={`${g.id}${i}`}><span>{g.name}</span><small>{stage === 2 ? g.wash : g.dry}</small></div>)}</div><div className="action-row"><button className="secondary" onClick={() => go(stage - 1)}>← Back</button><button className="primary" disabled={!loaded} onClick={() => go(stage + 1)}>{stage === 2 ? 'Start wash' : 'Start drying'} <span>→</span></button></div></div></section>}

    {stage === 4 && <section className="results-layout"><div className="outcomes"><div className="section-heading"><h2>Load outcomes</h2><span>{load.length} garment{load.length !== 1 ? 's' : ''}</span></div>{loaded ? load.map((g, i) => <article className="outcome" key={`${g.id}${i}`}><GarmentShape garment={g} small /><div><h3>{g.name}</h3><p>{outcome(g)}</p><small>Wash count: {g.washes + 1 + (history[g.id] || 0)}</small></div></article>) : <div className="empty">No load was run. Build a load to see observations.</div>}</div><aside className="journal"><p className="eyebrow">Laundry journal</p><h2>What did you notice?</h2><p>What would you keep or change next time?</p><textarea value={note} onChange={e => { setNote(e.target.value); setSaved(false) }} placeholder="I noticed that…" /><button className="primary full" onClick={() => { localStorage.setItem('laundry-lab-note', note); setSaved(true) }}>Save observation</button>{saved && <p className="saved">✓ Saved on this device</p>}<button className="secondary full" onClick={() => { setHistory(h => load.reduce((a, g) => ({ ...a, [g.id]: (a[g.id] || 0) + 1 }), h)); setLoad([]); go(1) }}>Build another load <span>→</span></button></aside></section>}

    {stage === 0 && <div className="footer-action"><button className="primary" onClick={() => go(1)}>I understand · Build a load <span>→</span></button></div>}
  </main>
}
