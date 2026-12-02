import { useState } from 'react'
import { materialScience } from './chemistry'
import { waterPredictionFeedback, washTogetherFeedback } from './fabScience'
import type { Material, MaterialId, PropertyKey } from './MaterialsLab'

export type FabMode = 'dashboard' | 'gallery' | 'compare' | 'create'
const serif = 'font-[Fraunces,serif] tracking-[-0.045em]'
const panel = 'min-w-0 rounded-3xl border border-[#ded3e9] bg-[#fffaf5] p-6 text-[#302646] sm:p-8'
const button = 'min-h-11 rounded-xl border border-[#b9abd0] bg-[#f3edf8] px-4 py-3 text-sm font-semibold text-[#514479] transition hover:bg-[#e7ddf4] disabled:cursor-not-allowed disabled:opacity-50'
const mono = 'font-[Roboto_Mono,monospace] text-[10px] font-medium uppercase tracking-[0.12em]'
const modeCards: { id: FabMode; name: string; title: string; description: string; tag: string; color: string }[] = [
  { id: 'gallery', name: 'Explore', title: 'Meet a material.', description: 'Investigate fabric, fiber, and molecule. Discover what makes each material behave the way it does.', tag: '9 materials to investigate', color: 'bg-[#eee6fa]' },
  { id: 'compare', name: 'Compare', title: 'Spot the differences.', description: 'Put two materials side by side. Same conditions, different fibers—what changes?', tag: 'A little side-by-side science', color: 'bg-[#fce5d5]' },
  { id: 'create', name: 'Create', title: 'Build laundry logic.', description: 'Connect IF–THEN blocks and apply them to automate your real basket in Laundry Lab.', tag: 'Little blocks. Big ideas.', color: 'bg-[#e4eddf]' },
]

export function FabIcon({ mode }: { mode: FabMode }) {
  return <svg viewBox="0 0 100 80" className="h-16 w-20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {mode === 'gallery' && <><path d="m18 18 43-6 7 42-43 7z" fill="#d4c4e6" /><path d="m29 16 7 42m5-44 7 42M20 30l42-6M22 43l42-6" opacity=".55" /><circle cx="65" cy="47" r="18" fill="#fffaf5" /><path d="m78 60 12 12M57 47h16m-8-8v16" /></>}
    {mode === 'compare' && <><rect x="12" y="16" width="30" height="47" rx="7" fill="#e5b99e" /><rect x="58" y="16" width="30" height="47" rx="7" fill="#c4b3da" /><path d="M20 29h14m-14 9h9m37-9h14m-14 9h9M44 39h12m-4-4 4 4-4 4" /><path d="M20 51h14m32 0h14" strokeDasharray="2 4" /></>}
    {mode === 'create' && <><rect x="14" y="12" width="72" height="18" rx="8" fill="#c4d5ba" /><rect x="24" y="36" width="62" height="16" rx="7" fill="#e5b99e" /><rect x="24" y="58" width="48" height="14" rx="7" fill="#d4c4e6" /><path d="M23 21h12m8 0h28M31 44h14m8 0h20M31 65h28M20 30v36h4" /></>}
  </svg>
}

export function FabNavigation({ mode, onMode }: { mode: FabMode; onMode: (mode: FabMode) => void }) {
  if (mode === 'dashboard') return null
  return <nav aria-label="Fab Lab navigation" className="mx-auto flex w-[calc(100%-30px)] max-w-[1240px] !justify-start border-b border-white/25 py-4 sm:w-[calc(100%-80px)]">
    <button onClick={() => onMode('dashboard')} className="min-h-11 rounded-full px-4 text-sm font-semibold text-[#fffaf5] transition hover:bg-white/10">← Fab Lab home</button>
  </nav>
}

export function FabDashboard({ onMode, onLaundryLab }: { onMode: (mode: FabMode) => void; onLaundryLab: () => void }) {
  return <div className="mx-auto w-[calc(100%-30px)] max-w-[1240px] pb-8 sm:w-[calc(100%-80px)]">
    <header className="relative pb-10 pt-12 sm:pb-12 sm:pt-16">
      <p className={`${mono} mb-5 text-[#ffe0cb]`}>The science in your everyday clothes</p>
      <div className="flex flex-wrap items-end justify-between gap-6"><h1 className={`${serif} m-0 max-w-3xl text-5xl leading-[1.03] sm:text-7xl`}>Get to know<br />your <em className="font-normal text-[#ffe0cb]">fabrics.</em></h1><p className="m-0 max-w-80 text-sm leading-7 text-[#efe8fc] sm:pb-1">Explore what textiles are made of, how they behave, and why it matters.<br /><span className="font-[Caveat,cursive] text-2xl text-[#ffe0cb]">A little curiosity goes a long way.</span></p></div>
    </header>
    <div className="mb-4 flex items-center justify-between gap-3"><p className={`${mono} m-0 text-[#efe8fc]`}>Choose your way in</p><span className="text-xs text-[#efe8fc]">No right order. Follow your curiosity.</span></div>
    <div className="grid gap-4 lg:grid-cols-3">{modeCards.map(card => <button key={card.id} onClick={() => onMode(card.id)} className="group flex min-h-64 flex-col rounded-3xl border border-[#e7ddf4] bg-[#fffaf5] p-6 text-left text-[#302646] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-8">
      <div className="mb-5 flex w-full items-start justify-between"><span className={`${serif} text-3xl font-semibold`}>{card.name}</span><span className={`grid h-20 w-24 place-items-center rounded-2xl ${card.color}`}><FabIcon mode={card.id} /></span></div>
      <h2 className="mb-2 text-base font-semibold">{card.title}</h2><p className="m-0 max-w-md text-sm leading-6 text-[#645b78]">{card.description}</p>
      <div className="mt-6 flex w-full items-center justify-between border-t border-[#ded3e9] pt-4"><span className="text-xs text-[#756088]">{card.tag}</span><span className="grid h-9 w-9 place-items-center rounded-full border border-[#bfb0d0] text-lg transition group-hover:bg-[#655a9c] group-hover:text-white">→</span></div>
    </button>)}</div>
    <aside className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/30 px-6 py-5"><div><p className={`${mono} mb-1 text-[#ffe0cb]`}>Understand it here. Apply it there.</p><p className="m-0 text-sm text-[#efe8fc]">Ready to turn fabric science into a better wash day?</p></div><button className="primary" onClick={onLaundryLab}>Go to Laundry Lab <span>→</span></button></aside>
  </div>
}

export function PropertyInvestigation({ material, propertyNames }: { material: Material; propertyNames: Record<PropertyKey, string> }) {
  const [selected, setSelected] = useState<PropertyKey | null>(null)
  return <section className="behavior-section"><p className="eyebrow">Investigate its properties</p><h2>Six properties. Six little mysteries.</h2><p className="mb-5 text-sm text-[#efe8fc]">Tap a property to discover what drives it. Higher means more—not necessarily better.</p>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{(Object.keys(propertyNames) as PropertyKey[]).map(key => <button key={key} aria-expanded={selected === key} aria-controls="property-explanation" onClick={() => setSelected(selected === key ? null : key)} className={`rounded-2xl border p-5 text-left text-[#302646] transition hover:bg-[#eee7f5] ${selected === key ? 'border-[#ffe0cb] bg-[#eee7f5] ring-2 ring-[#ffe0cb]' : 'border-[#ded3e9] bg-[#fffaf5]'}`}><span className="mb-4 flex justify-between text-sm font-semibold">{propertyNames[key]}<span aria-hidden="true">{selected === key ? '−' : '+'}</span></span><span className="flex items-center gap-1" aria-label={`${material.properties[key].value} out of 5`}>{Array.from({ length: 5 }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < material.properties[key].value ? 'bg-[#7771b7]' : 'bg-[#ded3e9]'}`} />)}<span className="ml-2 text-xs">{material.properties[key].value}/5</span></span></button>)}</div>
    {selected && <div id="property-explanation" className={`${panel} mt-4`} aria-live="polite"><h3 className={`${serif} mb-3 text-2xl`}>Why {material.name.toLowerCase()} behaves this way</h3><p className="text-sm leading-7">{material.properties[selected].explanation}</p><details className="mt-3 text-sm"><summary className="cursor-pointer py-2 font-semibold">Go one layer deeper</summary><p className="mt-3 leading-7 text-[#645b78]">{materialScience[material.id][selected === 'absorbency' || selected === 'drying' || selected === 'bleed' ? 'water' : selected === 'heat' || selected === 'shrink' ? 'heat' : 'fiber']}</p></details></div>}
    <p className="mt-4 text-xs leading-6 text-[#efe8fc]">Simplified teaching ratings, not universal measurements. Fiber type, yarn, construction, finishes, dyes, and care conditions can change the result.</p>
  </section>
}

export function MaterialPrediction({ material, onFabHome }: { material: Material; onFabHome: () => void }) {
  const [choice, setChoice] = useState('')
  const [revealed, setRevealed] = useState(false)
  const feedback = waterPredictionFeedback(material.id, choice)
  return <section className={`${panel} mt-8`}>
    <p className={`${mono} mb-3 text-[#855179]`}>Before you look closer…</p><h2 className={`${serif} mb-3 text-2xl`}>A drop of water meets {material.name.toLowerCase()}.</h2><p className="mb-4 text-sm leading-6 text-[#645b78]">In our simplified swatch model, with no water-repellent finish, what do you think happens? Make a prediction, then investigate.</p>
    <div className="flex flex-wrap gap-2">{['It wets readily', 'It mostly beads', 'It depends on the surface'].map(option => <button key={option} aria-pressed={choice === option} className={`${button} ${choice === option ? '!bg-[#655a9c] !text-white' : ''}`} onClick={() => { setChoice(option); setRevealed(false) }}>{option}</button>)}</div>
    {!revealed ? <button disabled={!choice} className={`${button} mt-4`} onClick={() => setRevealed(true)}>Check my prediction →</button> : <div className={`mt-5 rounded-xl border p-5 ${feedback.correct ? 'border-[#9cb59a] bg-[#eaf1e4]' : 'border-[#d5ac93] bg-[#fff0e4]'}`} role="status"><h3 className="mb-2 font-semibold">{feedback.title}</h3><p className="text-sm leading-7"><strong>Your idea: {choice}.</strong> {feedback.explanation}</p><button className={`${button} mt-4`} onClick={onFabHome}>Back to Fab Lab home</button></div>}
  </section>
}

export function CompareScenario({ materials, ids, onLaundryLab }: { materials: Material[]; ids: [MaterialId, MaterialId]; onLaundryLab: () => void }) {
  const [choice, setChoice] = useState('')
  const [result, setResult] = useState(false)
  const [reason, setReason] = useState('')
  const pair = ids.map(id => materials.find(m => m.id === id)!)
  const feedback = washTogetherFeedback(ids, choice)
  return <section className={`${panel} mt-6`}><p className={`${mono} mb-3 text-[#855179]`}>Put your knowledge to work</p><h2 className={`${serif} mb-3 text-3xl`}>Would you wash them together?</h2><p className="mb-4 text-sm leading-7">You have a {pair[0].name.toLowerCase()} garment and a {pair[1].name.toLowerCase()} garment. Choose a routine to check whether it’s a sensible starting point. “Gentle” means a machine cycle; air drying must still support each garment as its label requires.</p>
    <div className="flex flex-wrap gap-2">{['Cold · gentle · air dry', 'Hot · heavy · high heat', 'Separate and check labels'].map(option => <button key={option} className={`${button} ${choice === option ? '!bg-[#655a9c] !text-white' : ''}`} aria-pressed={choice === option} onClick={() => { setChoice(option); setResult(false) }}>{option}</button>)}</div><label className="chem-note">Why did you choose that?<textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="I think these fibers…" /></label>
    <button className={button} disabled={!choice} onClick={() => setResult(true)}>Check my choice</button>
    {result && <div className="mt-6" aria-live="polite"><div className={`mb-5 rounded-xl border p-5 ${feedback.correct ? 'border-[#9cb59a] bg-[#eaf1e4]' : 'border-[#d5ac93] bg-[#fff0e4]'}`}><h3 className="mb-2 font-semibold">{feedback.title}</h3><p className="text-sm leading-7">{feedback.explanation}</p></div><div className="grid gap-4 sm:grid-cols-2">{pair.map((m, i) => <article className="rounded-xl bg-[#eee7f5] p-4" key={i}><h3 className="mb-2 font-semibold">{m.name}</h3><p className="text-sm leading-7">{choice.startsWith('Hot') ? m.consequences.wash[0] + ' ' + m.consequences.machine[0] : `Typical label-dependent care: ${m.care.water}; ${m.care.cycle}; ${m.care.drying}.`}</p></article>)}</div><button className={`${button} mt-4`} onClick={onLaundryLab}>Apply this in Laundry Lab →</button></div>}
  </section>
}
