import Image from 'next/image'
import { useState } from 'react'
import ChemistryLab, { SmallExperiments } from './ChemistryLab'
import LaundryLogic from './LaundryLogic'
import type { ScratchRule } from './scratchLogic'
import UtilityIcon from './UtilityIcon'
import { type ChemistryId } from './chemistry'
import { FabDashboard, FabNavigation, MaterialPrediction, PropertyInvestigation, CompareScenario, type FabMode } from './FabWorkspaces'
const cottonTexture = '/laundry-assets/materials/cotton.jpg'
const denimTexture = '/laundry-assets/materials/denim.jpg'
const leatherTexture = '/laundry-assets/materials/leather.jpg'
const linenTexture = '/laundry-assets/materials/linen.jpg'
const nylonTexture = '/laundry-assets/materials/nylon.jpg'
const polyesterTexture = '/laundry-assets/materials/polyester.jpg'
const silkTexture = '/laundry-assets/materials/silk.jpg'
const spandexTexture = '/laundry-assets/materials/spandex.jpg'
const woolTexture = '/laundry-assets/materials/wool.jpg'

export type MaterialId = Exclude<ChemistryId, 'faux-fur'>
type Category = 'Natural' | 'Synthetic'
export type PropertyKey = 'absorbency' | 'stretch' | 'heat' | 'shrink' | 'bleed' | 'drying'
export type Material = {
  id: MaterialId
  name: string
  category: Category
  origin?: 'Plant-based' | 'Animal-based'
  image: string
  credit: string
  description: string
  teenDescription: string
  source: string
  examples: string[]
  feel: string[]
  properties: Record<PropertyKey, { value: number; explanation: string }>
  consequences: { wash: string[]; machine: string[]; hang: string[] }
  care: { water: string; cycle: string; drying: string; hand: string; symbols: string[] }
}

const materials: Material[] = [
  {
    id: 'cotton', name: 'Cotton', category: 'Natural', origin: 'Plant-based',
    image: cottonTexture,
    credit: 'Course material texture reference',
    description: 'A soft, absorbent fiber used in everyday clothes.',
    teenDescription: 'Cotton comes from the fluffy fibers around cotton seeds. It feels comfortable, takes in water easily, and can shrink when heat tightens the fibers.',
    source: 'Fluffy fibers surrounding the seeds of the cotton plant',
    examples: ['T-shirts', 'hoodies', 'socks', 'underwear'],
    feel: ['Soft', 'Breathable', 'Smooth', 'Medium weight'],
    properties: {
      absorbency: { value: 5, explanation: 'Cotton has high absorbency, so it holds more water and may take longer to dry.' },
      stretch: { value: 2, explanation: 'Cotton fibers have limited natural stretch unless the fabric is knitted or blended.' },
      heat: { value: 3, explanation: 'High heat can tighten cotton fibers and set wrinkles.' },
      shrink: { value: 4, explanation: 'Unfinished cotton may shrink noticeably in hot washing or drying.' },
      bleed: { value: 3, explanation: 'Dark or newly dyed cotton can release color, especially in warm water.' },
      drying: { value: 2, explanation: 'Because cotton holds water, thick cotton garments dry slowly.' },
    },
    consequences: {
      wash: ['Hot water may tighten the fibers and reduce the garment’s size.', 'Dark or new cotton may release dye into the wash water.'],
      machine: ['High heat may cause shrinkage and set deep wrinkles.', 'Repeated tumbling can slowly wear the surface.'],
      hang: ['Hanging reduces heat exposure but heavy wet cotton may stretch.', 'Good airflow helps this absorbent fabric release water.'],
    },
    care: { water: 'Cold or warm', cycle: 'Normal or gentle', drying: 'Low heat or hang dry', hand: 'Optional for delicate cotton', symbols: ['Machine wash cold', 'Tumble dry low', 'Medium iron'] },
  },
  {
    id: 'wool', name: 'Wool', category: 'Natural', origin: 'Animal-based',
    image: woolTexture,
    credit: 'Course material texture reference',
    description: 'A warm, springy fiber that can felt with heat and movement.',
    teenDescription: 'Wool grows as fleece on sheep and other animals. Its fibers have tiny overlapping scales that can lock together when heat, water, and agitation combine.',
    source: 'Fleece from sheep and other fiber-producing animals',
    examples: ['Sweaters', 'coats', 'scarves', 'winter socks'],
    feel: ['Fuzzy', 'Warm', 'Springy', 'Heavy'],
    properties: {
      absorbency: { value: 4, explanation: 'Wool can absorb a surprising amount of moisture without immediately feeling wet.' },
      stretch: { value: 3, explanation: 'Wool is naturally elastic, but wet garments can lose shape if pulled.' },
      heat: { value: 5, explanation: 'Wool is highly sensitive to heat combined with moisture and movement.' },
      shrink: { value: 5, explanation: 'Heat and agitation can lock wool fibers together, making fabric smaller and denser.' },
      bleed: { value: 3, explanation: 'Strongly dyed wool may release some color in warm water.' },
      drying: { value: 2, explanation: 'Wool holds moisture and should dry slowly in a supported shape.' },
    },
    consequences: {
      wash: ['Heat and strong agitation may felt the fibers.', 'A wet wool garment can stretch if lifted without support.'],
      machine: ['Dryer heat may shrink wool quickly and permanently.', 'Tumbling can make the surface denser and fuzzier.'],
      hang: ['Hanging wet wool may pull it out of shape.', 'Drying flat supports the garment while moisture leaves.'],
    },
    care: { water: 'Cold', cycle: 'Hand wash or wool/gentle', drying: 'Reshape and dry flat', hand: 'Often appropriate', symbols: ['Hand wash cold', 'Do not tumble dry', 'Dry flat'] },
  },
  {
    id: 'silk', name: 'Silk', category: 'Natural', origin: 'Animal-based',
    image: silkTexture,
    credit: 'Course material texture reference',
    description: 'A smooth, lightweight protein fiber with a natural sheen.',
    teenDescription: 'Silk is made from long fibers spun by silkworms. It feels smooth and strong when dry, but water, friction, and heat can change its shine and shape.',
    source: 'Long fibers from silkworm cocoons',
    examples: ['Blouses', 'dresses', 'ties', 'scarves'],
    feel: ['Smooth', 'Lightweight', 'Soft', 'Breathable'],
    properties: {
      absorbency: { value: 3, explanation: 'Silk absorbs some moisture, helping it feel comfortable against skin.' },
      stretch: { value: 2, explanation: 'Silk has limited stretch and is weaker when wet.' },
      heat: { value: 5, explanation: 'High heat can damage silk proteins and reduce its smooth sheen.' },
      shrink: { value: 3, explanation: 'Some silk fabrics shrink or tighten when washed with heat.' },
      bleed: { value: 4, explanation: 'Bright silk dyes may move when wet, especially in warm water.' },
      drying: { value: 4, explanation: 'Thin silk dries quickly when laid or hung away from direct sun.' },
    },
    consequences: {
      wash: ['Friction may dull the surface or create pale rub marks.', 'Warm water may encourage bright dyes to move.'],
      machine: ['Heat can weaken fibers and change the fabric’s sheen.', 'Tumbling may cause wrinkles and abrasion.'],
      hang: ['Gentle hanging can preserve shape for some garments.', 'Direct sun may fade strong colors.'],
    },
    care: { water: 'Cold', cycle: 'Hand wash or delicate', drying: 'Hang or lay flat in shade', hand: 'Often appropriate', symbols: ['Hand wash cold', 'Do not tumble dry', 'Low iron'] },
  },
  {
    id: 'polyester', name: 'Polyester', category: 'Synthetic',
    image: polyesterTexture,
    credit: 'Course material texture reference',
    description: 'A durable manufactured fiber that absorbs little water.',
    teenDescription: 'Polyester is a manufactured plastic-based fiber. It keeps its shape, dries fast, and resists wrinkles, but high heat can damage or permanently crease it.',
    source: 'Manufactured polymers formed into fine fibers',
    examples: ['Sportswear', 'fleece', 'jackets', 'school uniforms'],
    feel: ['Smooth', 'Lightweight', 'Quick-drying', 'Durable'],
    properties: {
      absorbency: { value: 1, explanation: 'Polyester absorbs little water, although oils and odors can cling to it.' },
      stretch: { value: 3, explanation: 'Fabric construction and added elastane can make polyester garments stretchy.' },
      heat: { value: 4, explanation: 'As a heat-sensitive synthetic, polyester may melt, glaze, or crease under high heat.' },
      shrink: { value: 1, explanation: 'Polyester usually resists shrinkage during ordinary laundering.' },
      bleed: { value: 2, explanation: 'Its dyes are often stable, though very dark items should still be separated at first.' },
      drying: { value: 5, explanation: 'Low absorbency allows polyester to dry quickly.' },
    },
    consequences: {
      wash: ['Heavy action can create static or surface pilling over time.', 'Oil-based stains may remain without enough detergent.'],
      machine: ['High heat may set wrinkles or damage elastic blends.', 'Low heat usually dries this low-absorbency fabric quickly.'],
      hang: ['Hanging helps avoid heat damage and dries quickly.', 'Shaking the garment first can reduce wrinkles.'],
    },
    care: { water: 'Cold or warm', cycle: 'Normal or gentle', drying: 'Low heat or hang dry', hand: 'Usually not necessary', symbols: ['Machine wash warm', 'Tumble dry low', 'Low iron'] },
  },
  {
    id: 'linen', name: 'Linen', category: 'Natural', origin: 'Plant-based',
    image: linenTexture,
    credit: 'Course material texture reference',
    description: 'A crisp, breathable plant fiber that wrinkles easily.',
    teenDescription: 'Linen comes from the stalk of the flax plant. It is cool, strong, and absorbent, with a naturally crisp texture that forms visible wrinkles.',
    source: 'Fibers inside the stalk of the flax plant',
    examples: ['Summer shirts', 'pants', 'dresses', 'table linens'],
    feel: ['Crisp', 'Breathable', 'Lightweight', 'Textured'],
    properties: {
      absorbency: { value: 5, explanation: 'Linen absorbs moisture quickly and feels cool in warm weather.' },
      stretch: { value: 1, explanation: 'Linen has very little stretch, so sharp folds can become deep creases.' },
      heat: { value: 3, explanation: 'Linen handles moderate heat but can shrink when high heat is combined with water.' },
      shrink: { value: 3, explanation: 'Untreated linen may shrink during its first hot washes.' },
      bleed: { value: 3, explanation: 'Deeply dyed linen may release color when new.' },
      drying: { value: 3, explanation: 'Thin linen dries fairly quickly even though it absorbs lots of water.' },
    },
    consequences: {
      wash: ['Strong spinning may set deep wrinkles.', 'Hot water may shrink untreated linen.'],
      machine: ['Overdrying creates firm wrinkles that are harder to smooth.', 'Moderate heat can dry linen efficiently.'],
      hang: ['Hanging while damp can let gravity soften wrinkles.', 'Clips or narrow hangers may leave marks.'],
    },
    care: { water: 'Cold or warm', cycle: 'Gentle or normal', drying: 'Hang or medium-low heat', hand: 'Optional for loosely woven linen', symbols: ['Machine wash warm', 'Tumble dry low', 'High iron'] },
  },
  {
    id: 'denim', name: 'Denim', category: 'Natural', origin: 'Plant-based',
    image: denimTexture,
    credit: 'Course material texture reference',
    description: 'A sturdy cotton twill that often carries surface indigo dye.',
    teenDescription: 'Denim is usually cotton woven in a strong diagonal pattern. Indigo sits near the yarn surface, so washing slowly creates the faded areas that make jeans look lived-in.',
    source: 'Usually cotton yarn woven in a diagonal twill pattern',
    examples: ['Jeans', 'jackets', 'skirts', 'overalls'],
    feel: ['Heavy', 'Rough', 'Durable', 'Structured'],
    properties: {
      absorbency: { value: 4, explanation: 'Cotton denim absorbs plenty of water and becomes heavy when wet.' },
      stretch: { value: 2, explanation: 'Classic denim stretches little; stretch denim includes elastic fiber.' },
      heat: { value: 3, explanation: 'Heat can shrink cotton denim and speed up fading.' },
      shrink: { value: 3, explanation: 'Raw or untreated denim can shrink more than prewashed jeans.' },
      bleed: { value: 5, explanation: 'New dark indigo denim can release visible blue dye.' },
      drying: { value: 2, explanation: 'Dense, absorbent denim takes time to dry completely.' },
    },
    consequences: {
      wash: ['Indigo may transfer to lighter garments.', 'Hot water may increase fading and shrinkage.'],
      machine: ['High heat can tighten the waistband and seams.', 'Tumbling increases surface fading and abrasion.'],
      hang: ['Hanging reduces heat shrinkage and preserves color.', 'The dense fabric needs airflow and extra drying time.'],
    },
    care: { water: 'Cold', cycle: 'Normal or gentle, inside out', drying: 'Hang dry or low heat', hand: 'Optional for raw denim', symbols: ['Machine wash cold', 'Tumble dry low', 'Medium iron'] },
  },
  {
    id: 'leather', name: 'Leather', category: 'Natural', origin: 'Animal-based',
    image: leatherTexture,
    credit: 'Course material texture reference',
    description: 'A durable animal hide material that needs specialized cleaning.',
    teenDescription: 'Leather is animal hide that has been treated to make it durable and flexible. Too much water can remove natural oils, while heat can make it stiff, cracked, or misshapen.',
    source: 'Animal hide preserved and softened through a process called tanning',
    examples: ['Jackets', 'shoes', 'belts', 'bags'],
    feel: ['Smooth', 'Heavy', 'Flexible', 'Durable'],
    properties: {
      absorbency: { value: 2, explanation: 'Finished leather resists some water, but moisture can still soak in and leave marks.' },
      stretch: { value: 2, explanation: 'Leather flexes with wear but may stretch permanently if pulled while wet.' },
      heat: { value: 5, explanation: 'High heat can remove moisture and oils, leaving leather stiff or cracked.' },
      shrink: { value: 4, explanation: 'Wet leather may shrink or warp when it dries too quickly.' },
      bleed: { value: 3, explanation: 'Dark leather dyes can transfer when the surface becomes wet or rubbed.' },
      drying: { value: 2, explanation: 'Leather should dry slowly at room temperature, away from direct heat.' },
    },
    consequences: {
      wash: ['Soaking may remove natural oils and leave water marks.', 'Machine agitation can scratch the finish and distort the shape.'],
      machine: ['Dryer heat may make leather shrink, stiffen, or crack.', 'Tumbling can scuff the surface and damage structured sections.'],
      hang: ['Slow air drying helps avoid heat damage.', 'A padded hanger can support a jacket while it dries away from sunlight.'],
    },
    care: { water: 'Avoid soaking', cycle: 'Do not machine wash', drying: 'Air dry away from heat', hand: 'Spot cleaning only unless the label says otherwise', symbols: ['Do not wash', 'Do not tumble dry', 'Professional leather clean'] },
  },
  {
    id: 'nylon', name: 'Nylon', category: 'Synthetic',
    image: nylonTexture,
    credit: 'Course material texture reference',
    description: 'A lightweight, strong synthetic fiber used in active and outdoor clothing.',
    teenDescription: 'Nylon is a manufactured fiber designed to be strong, smooth, and lightweight. It absorbs little water and dries quickly, but high heat can weaken, melt, or permanently wrinkle it.',
    source: 'Manufactured polymers melted and drawn into long, fine fibers',
    examples: ['Windbreakers', 'swimwear', 'tights', 'backpacks'],
    feel: ['Smooth', 'Lightweight', 'Flexible', 'Quick-drying'],
    properties: {
      absorbency: { value: 1, explanation: 'Nylon absorbs very little water, allowing it to dry quickly.' },
      stretch: { value: 4, explanation: 'Nylon bends and recovers well, especially in knitted activewear.' },
      heat: { value: 5, explanation: 'High heat can weaken, glaze, or melt nylon fibers.' },
      shrink: { value: 1, explanation: 'Nylon resists ordinary shrinkage but may distort under excessive heat.' },
      bleed: { value: 2, explanation: 'Most nylon dyes are stable, although dark new items may release some color.' },
      drying: { value: 5, explanation: 'Low absorbency makes nylon one of the faster-drying clothing fibers.' },
    },
    consequences: {
      wash: ['Heavy agitation may create snags or surface fuzz.', 'Warm water is usually tolerated, but cold water better protects color and shape.'],
      machine: ['High heat may melt, glaze, or permanently crease the fibers.', 'Low heat can dry nylon quickly because it holds little water.'],
      hang: ['Hanging avoids dryer heat and usually dries nylon quickly.', 'Keeping it away from radiators or direct heat protects the surface.'],
    },
    care: { water: 'Cold or warm', cycle: 'Gentle or normal', drying: 'Hang dry or very low heat', hand: 'Optional for thin or snag-prone items', symbols: ['Machine wash cold', 'Tumble dry low', 'Do not iron hot'] },
  },
  {
    id: 'spandex', name: 'Spandex', category: 'Synthetic',
    image: spandexTexture,
    credit: 'Course material texture reference',
    description: 'A highly elastic synthetic fiber usually blended into stretch clothing.',
    teenDescription: 'Spandex can stretch several times its original length and return to shape. Clothing usually contains only a small percentage blended with cotton, polyester, or nylon, and repeated heat can weaken that stretch recovery.',
    source: 'Manufactured elastic polymers spun into flexible fibers',
    examples: ['Leggings', 'sports bras', 'swimwear', 'stretch jeans'],
    feel: ['Stretchy', 'Smooth', 'Lightweight', 'Flexible'],
    properties: {
      absorbency: { value: 1, explanation: 'Spandex absorbs little water, but the other fibers in a blend may hold more.' },
      stretch: { value: 5, explanation: 'Spandex is designed to stretch far and recover its original shape.' },
      heat: { value: 5, explanation: 'High heat gradually weakens elastic bonds and reduces stretch recovery.' },
      shrink: { value: 1, explanation: 'Spandex itself resists shrinkage, though heat may distort or loosen the blend.' },
      bleed: { value: 2, explanation: 'Color behavior usually depends more on the main fiber and dye in the blend.' },
      drying: { value: 5, explanation: 'Spandex holds little moisture and usually dries quickly in a lightweight blend.' },
    },
    consequences: {
      wash: ['Heavy action may stretch seams and wear the elastic fibers.', 'Hot water can shorten the useful life of the stretch.'],
      machine: ['High heat may reduce elasticity and leave the garment loose.', 'Repeated tumbling can stress fitted seams and waistbands.'],
      hang: ['Air drying protects elastic recovery from dryer heat.', 'Supporting heavy wet garments prevents the blend from stretching out.'],
    },
    care: { water: 'Cold', cycle: 'Gentle', drying: 'Hang dry or no heat', hand: 'Appropriate for delicate fitted garments', symbols: ['Machine wash cold', 'Do not tumble dry', 'Do not iron'] },
  },
]

const propertyNames: Record<PropertyKey, string> = {
  absorbency: 'Absorbency', stretch: 'Stretch', heat: 'Heat sensitivity',
  shrink: 'Shrink risk', bleed: 'Color-bleeding risk', drying: 'Drying speed',
}

type MaterialView = FabMode | 'detail'

function Meter({ value, label }: { value: number; label: string }) {
  return <div className="material-meter" aria-label={`${label}: ${value} out of 5`}>
    {Array.from({ length: 5 }).map((_, i) => <span key={i} className={i < value ? 'filled' : ''} />)}
    <b>{value}/5</b>
  </div>
}

function CareIcon({ label }: { label: string }) {
  return <span className="material-care-icon"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M7 12h28l-3 22H10zM11 21c4-4 7 4 11 0s7-4 10 0" /><circle cx="21" cy="28" r="2" /></svg><span>{label}</span></span>
}

function LabHeader({ onHome, onLabelLab, onLaundryLab, onOpenNotebook, onFabHome }: { onHome: () => void; onLabelLab: () => void; onLaundryLab: () => void; onOpenNotebook: () => void; onFabHome: () => void }) {
  return <header className="topbar materials-topbar">
    <button className="materials-brand" onClick={onHome}>Laundry Lab</button>
    <nav className="lab-switcher" aria-label="Labs">
      <button className="step" onClick={onLabelLab}><b>01</b><span>Label Lab</span></button>
      <button className="step active" onClick={onFabHome}><b>02</b><span>Fab Lab</span></button>
      <button className="step" onClick={onLaundryLab}><b>03</b><span>Laundry Lab</span></button>
    </nav>
    <div className="topbar-actions"><button className="utility-button journal-btn" aria-label="Open laundry journal" title="Laundry journal" onClick={onOpenNotebook}><UtilityIcon name="journal" /></button><button className="utility-button home-link" aria-label="Go home" title="Home" onClick={onHome}><UtilityIcon name="home" /></button></div>
  </header>
}

export default function MaterialsLab({ onHome, onLabelLab, onLaundryLab, onJournal, initialMaterialId, onReturnToResults, onOpenNotebook, logicRules, onLogicRulesChange, onApplyLogic, laundryLoadNames, startInCreate }: {
  onHome: () => void
  onLabelLab: () => void
  onLaundryLab: () => void
  onJournal: (material: string, observation: string, key?: string) => void
  initialMaterialId?: ChemistryId
  onReturnToResults?: () => void
  onOpenNotebook: () => void
  logicRules: ScratchRule[]
  onLogicRulesChange: (rules: ScratchRule[]) => void
  onApplyLogic: () => void
  laundryLoadNames: string[]
  startInCreate?: boolean
}) {
  const initialMaterial = materials.find(material => material.id === initialMaterialId)
  const [view, setView] = useState<MaterialView>(initialMaterial ? 'detail' : startInCreate ? 'create' : 'dashboard')
  const [filter, setFilter] = useState<'All materials' | Category>('All materials')
  const [activeId, setActiveId] = useState<MaterialId>(initialMaterial?.id || 'cotton')
  const [compareIds, setCompareIds] = useState<[MaterialId, MaterialId]>(['cotton', 'wool'])
  const [zoomed, setZoomed] = useState(false)
  const [compareProperty, setCompareProperty] = useState<PropertyKey | null>(null)
  const active = materials.find(material => material.id === activeId)!
  const filtered = filter === 'All materials' ? materials : materials.filter(material => material.category === filter)

  const openMaterial = (id: MaterialId) => { setActiveId(id); setView('detail'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goGallery = () => { setView('gallery'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goMode = (mode: FabMode) => { setView(mode); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const mode: FabMode = view === 'detail' ? 'gallery' : view

  return <main className="materials-page">
    <LabHeader onHome={onHome} onLabelLab={onLabelLab} onLaundryLab={onLaundryLab} onOpenNotebook={onOpenNotebook} onFabHome={() => goMode('dashboard')} />
    <FabNavigation mode={mode} onMode={goMode} />
    {onReturnToResults && <div className="chem-return"><button className="secondary" onClick={onReturnToResults}>← Return to your laundry results</button><p>Your load and results are preserved.</p></div>}
    {view === 'dashboard' && <FabDashboard onMode={goMode} onLaundryLab={onLaundryLab} />}
    {view === 'create' && <LaundryLogic rules={logicRules} onRulesChange={onLogicRulesChange} onApply={onApplyLogic} loadNames={laundryLoadNames} />}

    {view === 'gallery' && <>
      <section className="materials-hero">
        <p className="eyebrow">Explore a material</p>
        <h1>Meet the fibers in your closet.</h1>
        <p>Explore how texture, absorbency, stretch, and heat sensitivity shape what happens in the laundry.</p>
      </section>
      <section className="materials-gallery-wrap">
        <div className="materials-toolbar">
          <div className="material-filters" aria-label="Filter materials">{(['All materials', 'Natural', 'Synthetic'] as const).map(option => <button key={option} className={filter === option ? 'chosen' : ''} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}</div>
          <span className="text-xs text-[#efe8fc]">{filtered.length} materials to explore</span>
        </div>
        <div className="materials-grid">{filtered.map(material => <article className="material-card" key={material.id}>
          <Image width={900} height={750} src={material.image} alt={`Close-up texture of ${material.name.toLowerCase()} fabric`} />
          <div><span className="material-category">{material.origin || material.category}</span><h2>{material.name}</h2><p>{material.description}</p><button onClick={() => openMaterial(material.id)}>Explore this material <span>→</span></button></div>
        </article>)}</div>
        <button className="materials-laundry-cta" onClick={onLaundryLab}>Try the Laundry Lab <span>→</span></button>
      </section>
    </>}

    {view === 'detail' && <>
      <section className="material-detail-head">
        <button className="text-back" onClick={goGallery}>← Back to materials</button>
        <div className="material-detail-intro">
          <figure className={zoomed ? 'zoomed' : ''}><Image width={900} height={750} src={active.image} alt={`Detailed close-up of ${active.name.toLowerCase()} fibers`} /><button className="grid min-h-11 min-w-11 place-items-center" aria-label={`Zoom ${active.name.toLowerCase()} texture`} title="Zoom texture" onClick={() => setZoomed(true)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg></button><figcaption>{active.credit}</figcaption></figure>
          <div><p className="eyebrow">{active.category} material</p><h1>{active.name}</h1><p className="material-lead">{active.teenDescription}</p><dl><div><dt>Where it comes from</dt><dd>{active.source}</dd></div><div><dt>Common clothing</dt><dd>{active.examples.join(', ')}</dd></div></dl><div className="feel-section"><p className="eyebrow">What does it feel like?</p><div>{active.feel.map(tag => <span key={tag}>{tag}</span>)}</div></div></div>
        </div>
      </section>
      <section className="material-detail-body">
        <MaterialPrediction key={`prediction-${active.id}`} material={active} onFabHome={() => goMode('dashboard')} />
        <ChemistryLab key={active.id} materialId={active.id} fromResults={Boolean(onReturnToResults)} />
        <div id="material-properties" className="scroll-mt-36"><PropertyInvestigation key={active.id} material={active} propertyNames={propertyNames} /></div>
        <section className="care-approach scroll-mt-36" id="material-care"><div><p className="eyebrow">Typical care approach</p><h2>A useful starting point</h2><p className="care-warning">Always check the garment’s actual care label. Fabric blends, dyes, trims, and garment construction can change the instructions.</p></div><dl><div><dt>Water temperature</dt><dd>{active.care.water}</dd></div><div><dt>Wash cycle</dt><dd>{active.care.cycle}</dd></div><div><dt>Drying method</dt><dd>{active.care.drying}</dd></div><div><dt>Hand washing</dt><dd>{active.care.hand}</dd></div></dl><div className="material-care-symbols">{active.care.symbols.map(symbol => <CareIcon key={symbol} label={symbol} />)}</div></section>
        <div className="material-actions"><button className="secondary" onClick={() => goMode('dashboard')}>Back to Fab Lab home</button><button className="secondary" onClick={onLaundryLab}>Try this fabric in Laundry Lab</button></div>
      </section>
      {zoomed && <div className="texture-lightbox" role="dialog" aria-modal="true" aria-label={`${active.name} texture enlarged`} onClick={() => setZoomed(false)}><Image width={900} height={750} src={active.image} alt={`Enlarged close-up of ${active.name.toLowerCase()} texture`} /><button onClick={() => setZoomed(false)}>Close zoom</button></div>}
    </>}

    {view === 'compare' && <section className="compare-page">
      <p className="eyebrow !mt-8">Compare materials</p><h1>Same wash, different response.</h1><p className="compare-intro">Choose two materials. Tap any property to discover why they differ—then put your understanding to the test.</p>
      <div className="compare-selectors">{compareIds.map((id, index) => <label key={index}>Material {index + 1}<select value={id} onChange={event => setCompareIds(current => {
        const next = [...current] as [MaterialId, MaterialId]; next[index] = event.target.value as MaterialId; return next
      })}>{materials.map(material => <option key={material.id} value={material.id}>{material.name}</option>)}</select></label>)}</div>
      <div className="comparison-table">
        {compareIds.map((id, index) => { const material = materials.find(item => item.id === id)!; return <article key={index}><Image width={900} height={750} src={material.image} alt={`${material.name} fabric texture`} /><h2>{material.name}</h2><p><strong>Texture</strong>{material.feel.join(' · ')}</p>{(Object.keys(propertyNames) as PropertyKey[]).map(key => <div key={key} className="!block"><button className="flex min-h-11 w-full flex-wrap items-center justify-between gap-3 text-left" aria-expanded={compareProperty === key} onClick={() => setCompareProperty(compareProperty === key ? null : key)}><span className="underline decoration-[#b9abd0] underline-offset-4">{propertyNames[key]} {compareProperty === key ? '−' : '+'}</span><Meter value={material.properties[key].value} label={propertyNames[key]} /></button>{compareProperty === key && <p className="mt-2 rounded-xl bg-[#eee7f5] p-3 text-xs leading-6">{material.properties[key].explanation}</p>}</div>)}<p><strong>Typical care</strong>{material.care.water} water · {material.care.cycle} · {material.care.drying}</p></article> })}
      </div>
      <p className="my-4 text-xs leading-6 text-[#efe8fc]">Ratings are simplified teaching aids, not measured constants. Higher means more of the property, not better. Construction, finishes, dye chemistry, and care conditions matter.</p>
      <CompareScenario key={compareIds.join('-')} materials={materials} ids={compareIds} onLaundryLab={onLaundryLab} />
      <div className="comparison-experiments">
        <SmallExperiments key={compareIds.join('-')} materialIds={compareIds} onJournal={onJournal} />
      </div>
    </section>}

  </main>
}

export { materials }
