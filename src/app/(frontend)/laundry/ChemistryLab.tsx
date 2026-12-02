import { useId, useState } from 'react'
import { chemistry, materialScience, wettingObservation, type ChemistryId } from './chemistry'

type JournalHandler = (material: string, observation: string, key?: string) => void
type Props = { materialId: ChemistryId; fromResults?: boolean }
const stages = ['Construction', 'Fiber', 'Molecule'] as const

function MolecularStructure({ id }: { id: ChemistryId }) {
  if (id === 'leather') return <g fill="none" strokeWidth="5">{[0, 1, 2].map(i => <path key={i} d={`M45 ${75 + i * 18} Q100 ${15 + i * 18} 155 ${75 + i * 18} T265 ${75 + i * 18} T375 ${75 + i * 18}`} stroke={['#8179b2', '#b46b91', '#56758d'][i]} />)}<text x="220" y="170" textAnchor="middle" fill="#51466d" stroke="none" fontSize="13">Triple helix → fibrils → bundles</text></g>
  if (id === 'spandex') return <g>{[55, 195, 335].map(x => <rect key={x} x={x} y="75" width="40" height="60" rx="4" fill="#63588a" />)}<path d="M95 105q15 -55 25 0t25 0t25 0h25m40 0q15 -55 25 0t25 0t25 0h25" fill="none" stroke="#b46b91" strokeWidth="5" /><text x="220" y="170" textAnchor="middle" fill="#51466d" fontSize="13">Hard anchors / flexible soft segments</text></g>
  if (id === 'silk') return <g>{[55, 115, 175, 235, 295, 355].map((x, i) => <g key={x}><path d={i % 2 ? `M${x} 45v90h-9l16 25 16-25h-9V45Z` : `M${x} 160V70h-9l16-25 16 25h-9v90Z`} fill="#9286bb" />{i < 5 && <path d={`M${x + 16} 90h38m-38 35h38`} stroke="#b46b91" strokeDasharray="4 4" />}</g>)}<text x="220" y="188" textAnchor="middle" fill="#51466d" fontSize="13">β-sheet packing / dotted hydrogen bonds</text></g>
  return <g>{[65, 140].map((y, row) => <g key={y} className="chem-chain">
    <path d={`M45 ${y}l45 -12 45 12 45 -12 45 12 45 -12 45 12 45 -12 45 12`} fill="none" stroke="#8179b2" strokeWidth="4" />
    {[70, 170, 270].map(x => <text key={x} x={x} y={y + 24} fill="#51466d" fontSize="13">{chemistry[id].family === 'cellulose' ? '–OH' : id === 'wool' ? 'peptide' : id === 'nylon' ? '–CONH–' : id === 'polyester' ? 'ester / ⌬' : 'polymer'}</text>)}
    {row === 0 && (id === 'wool'
      ? <><path d="M215 75v55" stroke="#b46b91" strokeWidth="3" /><text x="225" y="110" fill="#51466d" fontSize="13">S–S cross-link</text></>
      : (chemistry[id].family === 'cellulose' || id === 'nylon') && [85, 185, 285].map(x => <path key={x} d={`M${x} 95v30`} stroke="#b46b91" strokeWidth="2" strokeDasharray="5 4" />))}
  </g>)}</g>
}

function FiberDiagram({ id, level, knitted = false }: { id: ChemistryId; level: number; knitted?: boolean }) {
  const info = chemistry[id]
  return <svg key={`${id}-${level}-${knitted}`} className="chem-diagram overflow-hidden motion-safe:animate-[fab-investigate_0.7s_ease-out]" viewBox="0 0 440 220" role="img" aria-label={`${stages[level - 1]} schematic of ${info.name}`}>
    {id === 'leather' && level < 3 ? <>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M50 ${30 + i * 22}Q160 ${180 - i * 20} 220 ${40 + i * 20}T390 ${180 - i * 20}`} fill="none" stroke={i % 2 ? '#9286bb' : '#b9adce'} strokeWidth="9" />)}<text x="220" y="215" textAnchor="middle" fill="#51466d" fontSize="13">Interwoven collagen bundles · no yarns</text></>
      : level === 1 && knitted ? <>{[0, 1, 2, 3].map(row => <path key={row} d={`M45 ${35 + row * 45}${Array.from({ length: 6 }, () => 'q35 -35 35 0t25 0').join('')}`} fill="none" stroke={row % 2 ? '#8179b2' : '#c5b6dd'} strokeWidth="9" />)}</>
      : level === 1 ? <>{Array.from({ length: 9 }, (_, i) => <g key={i}><path d={`M${70 + i * 36} 22v176`} stroke="#c5b6dd" strokeWidth="15" /><path d={`M58 ${34 + i * 19}h324`} stroke="#8179b2" strokeWidth="8" strokeDasharray={id === 'denim' ? '70 24' : '28 8'} strokeDashoffset={id === 'denim' ? i * 24 : 0} /></g>)}</>
      : level === 2 ? <g className="chem-chain">
        {id === 'cotton' || id === 'denim' ? <><path d="M35 100Q80 57 125 103T215 103T305 103T405 100L405 118Q355 153 305 115T215 115T125 115T35 118Z" fill="#c5b6dd" stroke="#8179b2" strokeWidth="2" /><path d="M35 100Q80 140 125 103T215 103T305 103T405 100" stroke="#8179b2" strokeWidth="3" fill="none" /><text x="220" y="180" textAnchor="middle" fill="#51466d" fontSize="13">One cotton fiber · twisted, ribbon-like form</text></>
          : id === 'wool' ? <><path d="M30 92Q130 65 220 105T410 100L410 126Q320 148 220 129T30 117Z" fill="#c5b6dd" stroke="#8179b2" strokeWidth="2" />{Array.from({ length: 10 }, (_, j) => <path key={j} d={`m${44 + j * 35} 87 22 15 -15 24`} fill="none" stroke="#51446c" strokeWidth="2" />)}<text x="220" y="180" textAnchor="middle" fill="#51466d" fontSize="13">One wool fiber · overlapping surface scales</text></>
            : id === 'linen' ? <><path d="M30 90h380v35H30Z" fill="#c5b6dd" stroke="#8179b2" strokeWidth="2" />{[85, 180, 310].map(x => <path key={x} d={`m${x} 90 9 18 -9 17m-4-35 9 18-9 17`} stroke="#8179b2" strokeWidth="2" fill="none" />)}<text x="220" y="180" textAnchor="middle" fill="#51466d" fontSize="13">Flax fiber · illustrative nodes / dislocations</text></>
              : <><path d={id === 'spandex' ? 'M30 110q35-38 70 0t70 0t70 0t70 0t100 0' : 'M30 95Q220 80 410 95v25Q220 105 30 120Z'} fill={id === 'spandex' ? 'none' : '#c5b6dd'} stroke="#8179b2" strokeWidth={id === 'spandex' ? 12 : 2} /><text x="220" y="180" textAnchor="middle" fill="#51466d" fontSize="12">{id === 'silk' ? 'Silk filament · smooth surface, unlike scaled wool' : id === 'spandex' ? 'Elastic manufactured filament · symbolic, not a coil photo' : 'Smooth manufactured filament · illustrative contrast'}</text></>}
      </g>
      : <><MolecularStructure id={id} />
      <text x="220" y="205" textAnchor="middle" fill="#51466d" fontSize="13">{info.symbol}</text></>}
  </svg>
}

export default function ChemistryLab({ materialId, fromResults = false }: Props) {
  const info = chemistry[materialId]
  const profile = materialScience[materialId]
  const [knitted, setKnitted] = useState(false)
  const [hydroxyl, setHydroxyl] = useState<number | null>(null)
  const [level, setLevel] = useState(fromResults ? materialId === 'wool' ? 2 : 3 : 1)
  const hasConstructionToggle = !['leather', 'denim', 'faux-fur'].includes(materialId)
  return <section className="chemistry-lab" id="fabric-chemistry">
    <header className="chem-heading"><div><p className="eyebrow">From what you see to why it happens</p><h2>The chemistry inside {info.name.toLowerCase()}.</h2><p>Compare constructions, investigate a fiber, or follow the science down to a molecule.</p></div></header>
    <div className="chem-zoom-layout"><div className="chem-visual"><nav aria-label="Investigation level" className="chem-ladder">{stages.map((stage, i) => <button key={stage} className={i + 1 === level ? 'active' : ''} aria-pressed={i + 1 === level} onClick={() => setLevel(i + 1)}>{stage}</button>)}</nav><FiberDiagram id={materialId} level={level} knitted={knitted} />{level === 1 && hasConstructionToggle && <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Illustrative construction">{['Woven', 'Knitted'].map((name, i) => <button key={name} className={`rounded-full border px-[17px] py-[13px] text-[13px] font-bold transition-colors ${knitted === Boolean(i) ? 'border-[#7771b7] bg-[#7771b7] text-white' : 'border-[#d3cde2] bg-transparent text-[#5d5696] hover:bg-[#f0eef8]'}`} aria-pressed={knitted === Boolean(i)} onClick={() => setKnitted(Boolean(i))}>{name}</button>)}</div>}
      {level === 3 && info.family === 'cellulose' && <div className="mt-3"><p className="mb-2 text-center text-xs text-[#645b78]">Select a hydroxyl group to investigate its interaction with water.</p><div className="flex justify-center gap-3" role="group" aria-label="Select a cellulose hydroxyl group">{[1, 2, 3].map(n => <button key={n} aria-label={`Investigate hydroxyl group ${n}`} aria-pressed={hydroxyl === n} onClick={() => setHydroxyl(n)} className={`min-h-11 min-w-14 rounded-full border px-3 text-sm font-semibold ${hydroxyl === n ? 'border-[#655a9c] bg-[#655a9c] text-white' : 'border-[#b9abd0] bg-white text-[#514479]'}`}>–OH</button>)}</div></div>}
    </div>
      <div className="chem-explanation"><p className="eyebrow">{level === 1 ? 'Fabric construction' : level === 2 ? 'Fiber scale' : 'Molecular / symbolic scale'}</p><h3>{level === 1 ? 'Structure matters, too' : info.term}</h3><p>{level === 1 ? hasConstructionToggle ? knitted ? 'Knitted yarns form interlocking loops. Those loops can open under tension, often giving more stretch and drape than a comparable woven fabric. The fiber chemistry has not changed.' : 'Woven yarns interlace over and under each other. This structure usually gives more dimensional stability and less mechanical stretch than a comparable knit. The fiber chemistry has not changed.' : profile.construction : level === 2 ? profile.fiber : info.molecular}</p>{level === 1 && hasConstructionToggle && <details className="mt-3 text-xs leading-6"><summary className="cursor-pointer py-2 font-semibold">About {info.name.toLowerCase()} construction</summary>{profile.construction}</details>}{level === 3 && <><code>{info.symbol}</code>{hydroxyl !== null && info.family === 'cellulose' && <div className="my-4 rounded-xl border border-[#c4b6da] bg-[#eee7f5] p-4" aria-live="polite"><strong className="text-sm">–OH ··· H₂O</strong><p>Hydroxyl group {hydroxyl} can form hydrogen bonds with water. Sorption occurs mainly in accessible, less ordered regions—not every group is equally available. The dotted line represents an attraction, not a new covalent bond.</p></div>}<p className="chem-caution">{info.caution}</p></>}</div></div>
    <section className="mt-8 border-t border-[#ded3e9] pt-6" aria-label="Water, heat and agitation notes">
      <p className="eyebrow">How this material responds</p>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {(['water', 'heat', 'agitation'] as const).map(key => (
          <article key={key} className="rounded-2xl border border-[#d9d1e5] bg-[#faf8fc] p-5">
            <h3 className="capitalize">{key}</h3>
            <p className="text-sm leading-relaxed">{profile[key]}</p>
          </article>
        ))}
      </div>
    </section>
  </section>
}


export function SmallExperiments({ materialIds, onJournal }: {
  materialIds: [ChemistryId, ChemistryId]
  onJournal: JournalHandler
}) {
  const names = materialIds.map(id => chemistry[id].name)
  const info = { name: names.join(' vs ') }
  const [dropped, setDropped] = useState(false)
  const [repellent, setRepellent] = useState(false)
  const instanceId = useId()
  const [toolSaved, setToolSaved] = useState('')
  const [notebookSession] = useState(() => Date.now())
  const toolText = `${materialIds.map(id => `${chemistry[id].name}: ${wettingObservation(id, repellent)}`).join(' ')} These are qualitative responses, not measured drop times.`
  const toolEntryKey = `chem-extra-${notebookSession}-${instanceId}-${materialIds.join('-')}-water`
  return (
    <section className="chem-extras"><p className="eyebrow">Make another connection</p><h3>Water drop experiment</h3>
      <p className="mb-4 text-sm">Equal-volume drops on {names[0]} and {names[1]}.</p><div className="mb-4 flex flex-wrap items-center gap-4"><button className="secondary" onClick={() => { setDropped(value => !value); setToolSaved('') }}>{dropped ? 'Reset drops' : 'Drop water on swatches'}</button><label className="flex items-center gap-2"><input type="checkbox" checked={repellent} onChange={e => { setRepellent(e.target.checked); setToolSaved('') }} />Water-repellent finish</label></div><div className="chem-drop-grid" aria-live="polite">{materialIds.map((id, index) => <div key={index}><strong>{chemistry[id].name}{id === 'spandex' ? ' blend' : ''}</strong><span className={`chem-drop ${dropped ? repellent || id === 'polyester' || id === 'spandex' ? 'drop-3' : id === 'wool' || id === 'leather' || id === 'nylon' || id === 'faux-fur' ? 'drop-1' : 'drop-0' : ''}`}>{dropped ? 'H₂O' : '—'}</span><small>{dropped ? wettingObservation(id, repellent) : 'Ready for an equal-volume drop'}</small></div>)}</div>
      <div className="flex flex-wrap items-center gap-3"><button className="secondary" onClick={() => { setDropped(false); setRepellent(false); setToolSaved('') }}>Reset experiment</button><button className="secondary disabled:cursor-not-allowed disabled:opacity-50" disabled={!dropped} onClick={() => { onJournal(`${info.name} · Water drop`, toolText, toolEntryKey); setToolSaved(toolText) }}>Add observation to journal</button>{dropped && toolSaved === toolText && <span className="chem-save-status" role="status">Added to journal</span>}</div>
    </section>
  )
}
