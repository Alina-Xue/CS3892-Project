import { useState, type DragEvent, type ReactNode } from 'react'
import { actionGroups, actionLabels, conditionLabels, ruleSentence, type ConditionField } from './laundryLogic'
import { addScratchBlock, isPaletteBlock, newScratchRule, scratchRuleComplete, type PaletteBlock, type ScratchRule } from './scratchLogic'

const serif = 'font-[Fraunces,serif] tracking-[-0.035em]'
const mono = 'font-[Roboto_Mono,monospace] text-[10px] font-medium uppercase tracking-[0.12em]'
const softButton = 'min-h-11 rounded-xl border border-[#b9abd0] bg-[#f3edf8] px-4 py-2 text-xs font-semibold text-[#514479] transition hover:bg-[#e7ddf4] disabled:opacity-40'
const dragType = 'application/x-laundry-block'

function PalettePiece({ block, children, onAdd }: { block: PaletteBlock; children: ReactNode; onAdd: (block: PaletteBlock) => void }) {
  const category = block.startsWith('condition:') ? 'condition' : block.startsWith('action:') ? 'action' : 'control'
  return <button type="button" draggable onDragStart={event => { event.dataTransfer.setData(dragType, block); event.dataTransfer.effectAllowed = 'copy' }} onClick={() => onAdd(block)} className={`logic-block logic-block-${category} w-full cursor-grab text-left active:cursor-grabbing`} aria-label={`Add ${typeof children === 'string' ? children : block} block`}>{children}</button>
}

function DropSlot({ label, accepts, onDropBlock, children }: { label: string; accepts: 'condition' | 'action' | 'THEN'; onDropBlock: (block: PaletteBlock) => void; children?: ReactNode }) {
  const [over, setOver] = useState(false)
  const drop = (event: DragEvent) => {
    event.preventDefault(); event.stopPropagation(); setOver(false)
    const block = event.dataTransfer.getData(dragType)
    if (isPaletteBlock(block) && (block === accepts || block.startsWith(`${accepts}:`))) onDropBlock(block)
  }
  return <div aria-label={label} onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) { event.preventDefault(); event.stopPropagation(); setOver(true) } }} onDragLeave={() => setOver(false)} onDrop={drop} className={`min-w-0 rounded-xl border-2 border-dashed p-3 transition ${over ? 'border-[#655a9c] bg-[#e4dcf7] ring-4 ring-[#655a9c]/15' : 'border-[#b9abd0] bg-white/55'}`}>
    {children}<p className="m-0 py-1 text-xs leading-5 text-[#766b88]">+ {label}</p>
  </div>
}

export default function LaundryLogic({ rules, onRulesChange, onApply, loadNames }: { rules: ScratchRule[]; onRulesChange: (rules: ScratchRule[]) => void; onApply: () => void; loadNames: string[] }) {
  const setRules = (next: ScratchRule[] | ((rules: ScratchRule[]) => ScratchRule[])) => onRulesChange(typeof next === 'function' ? next(rules) : next)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [notice, setNotice] = useState('Start by dragging an IF block into your workspace.')
  const [canvasOver, setCanvasOver] = useState(false)
  const [actionCategory, setActionCategory] = useState('Wash')
  const visibleActionGroup = actionGroups.find(group => group.label === actionCategory)!
  const addBlock = (block: PaletteBlock, targetId = activeId) => {
    if (block === 'IF') {
      const id = crypto.randomUUID()
      setRules(items => [...items, newScratchRule(id)])
      setActiveId(id)
      setNotice('IF added. Drop a condition inside it, then add a THEN block.')
      return
    }
    const target = rules.find(rule => rule.id === targetId)
    if (!target) { setNotice('Add an IF block first, then select its stack.'); return }
    if (block.startsWith('action:') && !target.hasThen) { setNotice('Add a THEN block to this stack before adding actions.'); return }
    setRules(items => items.map(rule => rule.id === targetId ? addScratchBlock(rule, block) : rule))
    setActiveId(targetId)
    setNotice(block === 'THEN' ? 'THEN connected. Add an action from the green blocks.' : 'Block connected. Keep building, or apply your rules.')
  }
  const edit = (id: string, change: Partial<ScratchRule>) => { setRules(items => items.map(rule => rule.id === id ? { ...rule, ...change } : rule)) }
  const complete = rules.length > 0 && rules.every(scratchRuleComplete)
  return <section className="mx-auto w-[calc(100%-30px)] max-w-[1240px] pb-12 sm:w-[calc(100%-80px)]">
    <header className="flex flex-wrap items-end justify-between gap-5 py-9 sm:py-11"><div><p className={`${mono} mb-3 text-[#ffe0cb]`}>Fab Lab / Create</p><h1 className={`${serif} m-0 text-4xl text-[#fffaf5] sm:text-5xl`}>Little blocks. <em className="font-normal text-[#ffe0cb]">Better laundry.</em></h1><p className="mb-0 mt-3 text-sm leading-6 text-[#e9e3f8]">Build your blocks here. Let them set up your real load in Laundry Lab.</p></div><span className="font-[Caveat,cursive] text-2xl text-[#ffe0cb]">Think it. Build it. Try it.</span></header>
    <div className="overflow-hidden rounded-3xl border border-[#ded3e9] bg-[#fffaf5] text-[#302646] shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ded3e9] px-5 py-4 sm:px-6"><div><h2 className="m-0 text-sm font-semibold">Your laundry code</h2><p className="mb-0 mt-1 text-xs text-[#756088]">1. Connect blocks &nbsp; 2. Apply to Laundry Lab &nbsp; 3. Add clothes there</p></div><div className="flex gap-2"><button className={softButton} disabled={!rules.length} onClick={() => { setRules([]); setActiveId(null); setNotice('Canvas cleared. Drag an IF block to start again.') }}>Clear</button><button className="flex min-h-11 items-center gap-2 rounded-xl bg-[#547459] px-6 text-sm font-bold text-white transition hover:bg-[#3d5c42] disabled:cursor-not-allowed disabled:opacity-45" disabled={!complete} onClick={onApply}><svg aria-hidden="true" width="14" height="16" viewBox="0 0 14 16" fill="currentColor"><path d="M1 1v14l12-7z" /></svg>Apply to Laundry Lab</button></div></div>
      <div className="grid md:grid-cols-[250px_minmax(0,1fr)]">
        <aside aria-label="Block toolbox" className="border-b border-[#ded3e9] bg-[#f1ebf6] p-5 md:border-b-0 md:border-r"><h2 className={`${mono} mb-2 text-[#756088]`}>Block toolbox</h2><p className="mb-5 text-xs leading-5 text-[#756088]">Drag blocks to the right.<br />Or select a stack and tap a block.</p>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-1"><div><h3 className="mb-3 text-xs font-bold text-[#94602c]">Structure</h3><div className="grid gap-4"><PalettePiece block="IF" onAdd={addBlock}>IF</PalettePiece><PalettePiece block="THEN" onAdd={addBlock}>THEN</PalettePiece></div></div>
          <div className="col-span-2 md:col-span-1"><h3 className="mb-3 text-xs font-bold text-[#655a9c]">Conditions · what’s in the load?</h3><div className="grid gap-2">{(Object.keys(conditionLabels) as ConditionField[]).map(key => <PalettePiece key={key} block={`condition:${key}`} onAdd={addBlock}>{conditionLabels[key]}</PalettePiece>)}</div></div>
          <div className="col-span-2 md:col-span-1"><h3 className="mb-3 text-xs font-bold text-[#547459]">Actions · what should happen?</h3><label className="mb-4 grid gap-2 text-xs font-semibold text-[#547459]">Action category<select value={actionCategory} onChange={event => setActionCategory(event.target.value)} className="min-h-11 w-full rounded-xl border border-[#a8baa5] bg-[#fffaf5] px-3 text-sm text-[#435b48]">{actionGroups.map(group => <option key={group.label} value={group.label}>{group.label}</option>)}</select></label><section aria-label={`${visibleActionGroup.label} action blocks`}><div className="grid gap-3">{visibleActionGroup.actions.map(key => <PalettePiece key={key} block={`action:${key}`} onAdd={addBlock}>{actionLabels[key]}</PalettePiece>)}</div></section></div></div>
        </aside>
        <div className="flex min-w-0 flex-col"><div className="border-b border-[#ded3e9] bg-white/70 p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="m-0 text-xs font-bold">Connected to your Laundry Lab basket</h3><p className="mb-0 mt-2 text-xs leading-6 text-[#756088]">{loadNames.length ? `${loadNames.length} items: ${loadNames.join(', ')}` : 'No clothes yet? Apply your blocks, then build your basket in Laundry Lab.'}</p><p className="mb-0 mt-1 text-xs leading-6 text-[#756088]">Only settings named in your matching blocks are automated. Everything else is yours to choose in Laundry Lab.</p></div></div></div>
          <div aria-label="Code workspace" onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) { event.preventDefault(); setCanvasOver(true) } }} onDragLeave={() => setCanvasOver(false)} onDrop={event => { event.preventDefault(); setCanvasOver(false); const block = event.dataTransfer.getData(dragType); if (isPaletteBlock(block)) addBlock(block) }} className={`logic-code-canvas min-h-[520px] flex-1 p-5 sm:p-8 ${canvasOver ? 'ring-4 ring-inset ring-[#b9abd0]' : ''}`}>
            <div className="mb-6 flex items-center justify-between gap-2"><span className={`${mono} text-[#8a7c9a]`}>Workspace</span><span className="text-[11px] text-[#8a7c9a]">{rules.length} rule{rules.length === 1 ? '' : 's'}</span></div>
            {!rules.length && <div className="mx-auto mt-16 max-w-xs rounded-3xl border-2 border-dashed border-[#c9bdd7] bg-white/80 p-8 text-center"><span className="logic-block logic-block-control mx-auto mb-6 inline-block px-8 text-base font-bold">IF</span><h3 className={`${serif} mb-2 text-2xl`}>It starts with an “if.”</h3><p className="mb-5 text-xs leading-6 text-[#756088]">Bring an IF block here. Add what to look for, then tell your laundry what to do.</p><button className={softButton} onClick={() => addBlock('IF')}>Add my first block</button></div>}
            <div className="grid gap-7">{rules.map((rule, index) => <article key={rule.id} className={`min-w-0 rounded-2xl p-3 transition sm:p-4 ${activeId === rule.id ? 'bg-[#e8def4]/70 ring-2 ring-[#b9abd0]' : 'bg-white/60 ring-1 ring-[#ded3e9]'}`} onClick={() => setActiveId(rule.id)}><div className="mb-4 flex items-center justify-between"><button aria-pressed={activeId === rule.id} onClick={() => setActiveId(rule.id)} className="min-h-9 text-xs font-semibold text-[#756088]">Rule {index + 1}{activeId === rule.id ? ' · selected' : ' · select'}</button><button aria-label={`Delete rule ${index + 1}`} className="h-9 w-9 rounded-lg text-lg text-[#8b3e4f] hover:bg-white" onClick={event => { event.stopPropagation(); setRules(items => items.filter(item => item.id !== rule.id)); if (activeId === rule.id) setActiveId(null) }}>×</button></div>
              <div className="rounded-xl border border-[#cc984e] bg-[#efc887] p-3"><span className="mb-3 block text-sm font-extrabold text-[#68451f]">IF</span><DropSlot label="Drop condition blocks here" accepts="condition" onDropBlock={block => addBlock(block, rule.id)}><div className="flex flex-wrap items-center gap-2">{rule.conditions.map((condition, ci) => <div key={condition} className="contents">{ci > 0 && <button aria-label={`Switch condition connector for rule ${index + 1}`} className="rounded-full border border-[#9d8bb7] bg-white px-3 py-2 text-[10px] font-bold text-[#655a9c]" onClick={() => edit(rule.id, { join: rule.join === 'AND' ? 'OR' : 'AND' })}>{rule.join}</button>}<span className="logic-block logic-block-condition inline-flex items-center gap-2">{conditionLabels[condition]}<button aria-label={`Remove ${conditionLabels[condition]}`} onClick={() => edit(rule.id, { conditions: rule.conditions.filter(item => item !== condition) })} className="grid h-6 w-6 shrink-0 place-items-center rounded-full hover:bg-white/20">×</button></span></div>)}</div></DropSlot>
              {rule.hasThen ? <div className="mt-3"><span className="mb-3 block text-sm font-extrabold text-[#68451f]">THEN</span><DropSlot label="Drop action blocks here" accepts="action" onDropBlock={block => addBlock(block, rule.id)}><div className="grid justify-items-start gap-3">{rule.actions.map(action => <span key={action} className="logic-block logic-block-action inline-flex max-w-full items-center gap-2">{actionLabels[action]}<button aria-label={`Remove ${actionLabels[action]}`} onClick={() => edit(rule.id, { actions: rule.actions.filter(item => item !== action) })} className="grid h-6 w-6 shrink-0 place-items-center rounded-full hover:bg-white/20">×</button></span>)}</div></DropSlot></div> : <div className="mt-3"><DropSlot label="Connect a THEN block here" accepts="THEN" onDropBlock={block => addBlock(block, rule.id)} /></div>}</div>
              <p className="mb-0 mt-4 text-xs leading-6 text-[#756088]">{ruleSentence(rule)}</p>
            </article>)}</div>
            {rules.length > 0 && <button onClick={() => addBlock('IF')} className="mt-6 min-h-12 w-full rounded-2xl border-2 border-dashed border-[#c9bdd7] bg-white/40 text-xs font-semibold text-[#756088]">+ Drop an IF block here for another rule</button>}
          </div><div className="border-t border-[#ded3e9] bg-[#fffaf5] px-5 py-4"><p role="status" className="m-0 text-xs leading-5 text-[#756088]">{notice}</p>{rules.length > 0 && !complete && <p className="mb-0 mt-1 text-xs text-[#94602c]">Each rule needs a condition, a THEN block, and an action before you apply them.</p>}</div>
        </div>
      </div>
    </div>
    <p className="mt-5 text-center text-xs leading-6 text-[#e9e3f8]">A little experiment, not a guarantee. Check the care labels. Your blocks choose only the settings you put in them.</p>
  </section>
}
