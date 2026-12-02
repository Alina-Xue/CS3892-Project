export type ChemistryId = 'cotton' | 'wool' | 'silk' | 'polyester' | 'linen' | 'denim' | 'leather' | 'nylon' | 'faux-fur' | 'spandex'
export type Levers = { heat: number; water: number; agitation: number }
type Chemistry = { name: string; family: 'cellulose' | 'protein' | 'synthetic' | 'hide'; term: string; symbol: string; plain: string; molecular: string; visible: string; caution: string }
export const chemistry: Record<ChemistryId, Chemistry> = {
  cotton: { name: 'Cotton', family: 'cellulose', term: 'Hydrogen bonding', symbol: 'Cellulose–OH ··· H₂O',
    plain: 'Cotton has many sites that attract water. Wetting lets some links between chains rearrange; drying makes links in new positions.',
    molecular: 'Cellulose is a linear chain of β-D-glucose units linked β(1→4). Hydroxyl (–OH) groups form intra- and intermolecular hydrogen bonds in crystalline and amorphous regions. Water mainly enters less ordered regions and swells the fiber. Yarn crimp and manufacturing-stress relaxation contribute to dimensional shrinkage; this is not melting.',
    visible: 'The fabric absorbs water, creases, or relaxes into a smaller shape.',
    caution: 'Ordinary washing does not break the covalent backbone of cellulose. Cotton shrinkage is not wool felting.' },
  wool: { name: 'Wool', family: 'protein', term: 'Keratin & felting', symbol: 'Keratin–S–S–Keratin',
    plain: 'Wool has tiny surface scales. Moisture and movement help fibers migrate and catch on each other, making a denser fabric.',
    molecular: 'Keratin polypeptides have peptide bonds, hydrogen bonds, ionic interactions, and covalent disulfide cross-links between cysteine residues. Cuticle scales surround the cortex. Felting comes mainly from directional scale friction and fiber migration, not from ordinary washing breaking disulfide bonds.',
    visible: 'The sweater becomes smaller, denser, and difficult to restore.',
    caution: 'Wool felting differs from relaxation shrinkage in cotton. Some machine-washable wool is treated to resist felting.' },
  silk: { name: 'Silk', family: 'protein', term: 'Fibroin protein', symbol: '–CO–NH–  ···  –CO–NH–',
    plain: 'Silk is made of tightly packed protein chains. Wet fibers are more vulnerable to friction; chlorine bleach can damage the protein.',
    molecular: 'Fibroin contains glycine-, alanine-, and serine-rich sequences that pack into β-sheet crystalline regions, stabilized by hydrogen bonds, with less ordered regions between them. Peptide bonds form its backbone. Water swells silk and lowers wet tensile strength; it does not dissolve fibroin in ordinary washing.',
    visible: 'Strong rubbing can dull the sheen, weaken seams, or leave surface marks.',
    caution: 'Chlorine bleach damages silk. Protease can attack fibroin when enzyme type, activity, dose, pH, temperature, and exposure time permit; not every enzyme detergent causes the same damage.' },
  polyester: { name: 'Polyester', family: 'synthetic', term: 'Hydrophobic polymer', symbol: '–[ester-linked chain]ₙ–',
    plain: 'Polyester attracts little water, so it dries quickly. Body oils can stick to it; dry conditions and friction can build static.',
    molecular: 'Most apparel polyester is polyethylene terephthalate (PET): ester-linked chains with aromatic benzene rings and crystalline/amorphous regions. Ester groups are polar, but the overall backbone is comparatively hydrophobic. Heat increases chain mobility; excessive heat can deform, glaze, or eventually fuse fibers.',
    visible: 'Fast drying, retained oily odors, static, or heat-set wrinkles.',
    caution: 'A polyester/elastane blend may lose stretch because its elastane is more heat-sensitive than the main fiber.' },
  linen: { name: 'Linen', family: 'cellulose', term: 'Cellulose & stiffness', symbol: 'Cellulose–OH ··· H₂O',
    plain: 'Flax fibers contain water-attracting sites like cotton. Their stiff structure and low stretch make folds easy to see.',
    molecular: 'Flax is mainly cellulose, with residual hemicellulose and pectin depending on processing. Hydroxyl groups hydrogen-bond with water. Highly oriented, relatively crystalline microfibrils give strength and stiffness but low extension: folds persist rather than springing back. Cellulose does not melt.',
    visible: 'Water is absorbed, and wrinkles become more noticeable.',
    caution: 'Fiber chemistry is only part of the story: weave, finishing, and garment construction also matter.' },
  denim: { name: 'Denim', family: 'cellulose', term: 'Indigo & surface abrasion', symbol: 'Indigo shell → pale cotton core',
    plain: 'Indigo is often concentrated near the outside of denim yarn. Friction gradually removes the colored surface and reveals a paler core.',
    molecular: 'In vat dyeing, reduced soluble indigo enters the yarn surface, then oxidizes to an insoluble form. Many indigo-dyed yarns are ring-dyed. Abrasion and removal of loose dye cause fading and transfer.',
    visible: 'Jeans fade at knees, seams, and other areas that rub.',
    caution: 'Not all denim uses indigo or ring-dyeing. Unlike reactive dyes, indigo is not covalently bonded to cellulose.' },
  leather: { name: 'Leather', family: 'hide', term: 'Tanned collagen', symbol: 'Collagen network + tanning links',
    plain: 'Leather is a treated network of protein fibers. Soaking and rapid drying can redistribute oils and make it stiff.',
    molecular: 'Type I collagen has three polypeptide α-chains in a triple helix, assembled into fibrils and fiber bundles. Tanning stabilizes this network through interactions/cross-links; oils and fatliquors lubricate bundles. Wet heat can denature collagen and contract the network. Leather is not a thermoplastic.',
    visible: 'The surface may stiffen, warp, crack, or develop water marks.',
    caution: 'Do not treat leather like a washable textile. Use the actual care label and specialist advice.' },
  nylon: { name: 'Nylon', family: 'synthetic', term: 'Polyamide chains', symbol: '–CO–NH–  ···  –CO–NH–',
    plain: 'Nylon has strong, flexible chains. It takes up a little water, but much less than cotton, and too much heat can change its shape.',
    molecular: 'Nylon 6 and nylon 6,6 are polyamides with repeating –CONH– groups that hydrogen-bond between chains. Amide groups attract more moisture than PET; water can plasticize the polymer and change stiffness. Nylon is thermoplastic: heat can set shape or, at excessive exposure, glaze or melt it.',
    visible: 'Lightweight fabrics dry fairly quickly but can become heat-set or distorted.',
    caution: 'Stretch nylon clothing often contains elastane, which needs additional protection from heat and chlorine.' },
  'faux-fur': { name: 'Faux fur', family: 'synthetic', term: 'Synthetic pile & backing', symbol: 'Long polymer fibers + textile backing',
    plain: 'Faux fur has long plastic-based fibers attached to fabric. Heat and rubbing can curl, tangle, or flatten the pile.',
    molecular: 'Polyester, acrylic, or modacrylic pile fibers are heat-sensitive polymers. Heating changes chain mobility, and mechanical entanglement can mat the pile.',
    visible: 'The surface may become tangled or lose its fluffy texture.',
    caution: 'Faux fur is not natural fur; backing and pile composition determine its actual care instructions.' },
  spandex: { name: 'Spandex', family: 'synthetic', term: 'Elastic polymer segments', symbol: 'Coiled chain ⇄ stretched chain',
    plain: 'Flexible chain segments uncoil when stretched and recoil when released. Heat and chlorine can weaken this recovery.',
    molecular: 'Elastane is segmented polyurethane: flexible amorphous soft segments uncoil/align under strain and recoil through entropic elasticity. Urethane-rich hard domains act as physical cross-links. Heat and oxidants such as chlorine can weaken chains/anchors and permanently reduce recovery.',
    visible: 'A waistband or leggings may become loose and less springy.',
    caution: 'Spandex is usually a small part of a blend. Overall absorbency depends on the other fibers, too.' },
}
type MaterialScience = { construction: string; fiber: string; water: string; heat: string; agitation: string; reversibility: string }

// Educational mechanisms from the supplied Textile Chemistry reference (v2).
// Exposure bands are illustrative, not measured thresholds or garment predictions.
export const materialScience: Record<ChemistryId, MaterialScience> = {
  cotton: {
    construction: 'Cotton staple fibers are spun into yarn for plain weave, twill, or knits. Construction changes mechanical behavior, not cellulose chemistry.',
    fiber: 'Convoluted seed fibers with a lumen; swelling changes fiber diameter and yarn packing.',
    water: 'Hydroxyl groups hydrogen-bond with water in less ordered regions; fibers swell and wet mass rises. Yarn gaps also transport liquid by capillary action.',
    heat: 'Cellulose does not melt. Wet/heat cycles relax yarn crimp and residual construction stresses; excessive heat can yellow, embrittle, or scorch.',
    agitation: 'Friction can fuzz or pill surfaces and accelerate dye loss. Wet agitation can aid fabric relaxation, but cotton does not scale-felt like wool.',
    reversibility: 'Swelling mostly reverses on drying. Relaxation shrinkage can remain; scorching and chemical degradation are irreversible.',
  },
  wool: {
    construction: 'Wool can be woven into suiting or knitted into sweaters. Both can felt; knit loops may become locked as fibers migrate.',
    fiber: 'Overlapping cuticle scales surround a complex cortex; natural crimp contributes bulk and resilience.',
    water: 'The surface lipid and scales can slow initial wetting, while the protein interior absorbs moisture, swells, and becomes more deformable.',
    heat: 'Heat increases mobility. Moisture, friction, and heat together raise felting risk; excessive hot wet treatment can denature protein and reduce strength.',
    agitation: 'Directional scales act as ratchets: moisture and repeated movement let fibers migrate and interlock, closing pores and compacting the fabric.',
    reversibility: 'Ordinary hydration can reverse. Felting is generally irreversible at normal care scale; superwash surface treatments reduce this risk.',
  },
  silk: {
    construction: 'Silk filaments can form plain weave, satin, crepe, or knits. Satin names a weave, not a fiber.',
    fiber: 'Typically long, smooth fibroin filaments; raw silk also has a sericin coating, often removed during degumming.',
    water: 'Silk absorbs moisture and swells but loses wet strength. Water spotting depends on minerals, contaminants, dyes, and finishes.',
    heat: 'Prolonged high heat can yellow and weaken protein. Steam or direct heat may mark the finish or alter surface sheen.',
    agitation: 'Wet rubbing can abrade or snag filaments, disturb yarn alignment, and leave permanent shine, creases, or distortion.',
    reversibility: 'Swelling may reverse; abrasion, protein degradation, and some surface marks do not simply disappear after drying.',
  },
  polyester: {
    construction: 'PET filament or staple yarn can be woven, knitted, textured, or made into fleece. Mechanical stretch and wicking depend on construction.',
    fiber: 'Synthetic filaments have low internal moisture uptake; liquid can still travel through spaces between fibers and yarns.',
    water: 'Low moisture regain supports quick drying, but capillary wicking is distinct from fiber absorption. Oily soils can adhere to PET.',
    heat: 'Thermoplastic chains gain mobility with heat. Heat setting can stabilize shape; excessive exposure can shrink, glaze, deform, or eventually fuse fibers.',
    agitation: 'Despite good abrasion resistance, fabrics can snag, pill, lose finishes, and shed microfibers under repeated rubbing.',
    reversibility: 'Heat setting may retain a new shape after cooling. Fusion, oxidation, and severe polymer degradation are irreversible.',
  },
  linen: {
    construction: 'Flax fibers make plain weave, twill, canvas, and occasional knits. Yarn type and finishing influence crispness and drape.',
    fiber: 'Long, stiff flax fibers have highly aligned microfibrils and low extensibility.',
    water: 'Hydrophilic cellulose absorbs water and releases it relatively readily. Swelling and stress relaxation can soften fabric over repeated laundering.',
    heat: 'Cellulose does not melt. Heat can relax construction stresses or, in excess, yellow/scorch the fiber; dye and finish affect tolerance.',
    agitation: 'Surfaces can fuzz and loosely constructed fabrics may distort. Repeated sharp creases fatigue and can break stiff fibers.',
    reversibility: 'Swelling mostly reverses. Relaxation shrinkage can persist, and broken fibers at hard folds cannot be restored by drying.',
  },
  denim: {
    construction: 'Classic denim is a warp-faced twill, often 3/1, usually with dyed warp and undyed weft. Denim is a construction, not a fiber.',
    fiber: 'Usually cotton cellulose; ring-dyed yarns have indigo-rich outer layers and a paler core. Stretch denim may also contain elastane.',
    water: 'Cotton swells. Loose indigo can transfer, but oxidized indigo is poorly soluble: wetting alone does not dissolve all the color.',
    heat: 'The cotton base can relax/shrink with hot washing or drying. Added elastane is more vulnerable to loss of recovery under heat.',
    agitation: 'Abrasion removes indigo-rich surface material and reveals the pale core. Fading can precede meaningful fiber loss; excessive abrasion eventually thins yarns.',
    reversibility: 'Removed dye does not return on drying. Model color loss separately from fiber wear and dimensional shrinkage.',
  },
  leather: {
    construction: 'No weave or knit: hide is a three-dimensional collagen-bundle network with a grain surface and fibrous corium.',
    fiber: 'Collagen fibrils form larger interwoven bundles. Tanning, coatings, thickness, and lubrication strongly influence behavior.',
    water: 'Depending on finish, water can enter and swell collagen, mobilize finishing agents, and remove oils; drying may leave stains or stiffness.',
    heat: 'Wet heat can denature and contract collagen. Excessive dry heat removes moisture/oils and can stiffen or crack leather; it does not thermoplastically melt.',
    agitation: 'Rubbing scuffs grain coatings and dyes. Wet mechanical stress can distort the hide; leather does not yarn-pill or unravel.',
    reversibility: 'Some hydration reverses, but collagen denaturation/shrinkage and cracked coatings are not repaired by simple drying or conditioning.',
  },
  nylon: {
    construction: 'Nylon filaments or staple yarn can form ripstop, hosiery, and other woven or knitted fabrics; elastane blends are common.',
    fiber: 'Strong, fatigue-resistant polyamide filaments; amide groups take up more moisture than PET.',
    water: 'Amide groups attract water, which can plasticize the polymer and alter stiffness/dimensions. Uptake and drying depend on nylon type and finish.',
    heat: 'Thermoplastic nylon can be heat-set; excessive exposure can shrink, glaze, deform, or melt it. Heat and UV can accelerate yellowing.',
    agitation: 'Good abrasion resistance is not immunity: rubbing can cause snags, pilling, fuzz, or filament damage depending on construction.',
    reversibility: 'Moisture plasticization can reverse as it dries; a heat-set shape may remain. Melting and chemical degradation are irreversible.',
  },
  spandex: {
    construction: 'Usually a component of covered/core-spun yarn, plated knit, or stretch woven fabric, not a standalone garment fabric.',
    fiber: 'Elastic filaments combine soft mobile segments and harder physical anchoring domains.',
    water: 'Elastane absorbs relatively little water. In real stretch fabrics, companion fibers and finishes largely determine absorbency.',
    heat: 'Damaging heat and chlorine oxidation can weaken polyurethane chains/anchors and reduce elastic recovery, even at small blend percentages.',
    agitation: 'Repeated extension and abrasion fatigue elastic filaments. Covering fibers may pill independently while the elastic core loses recovery.',
    reversibility: 'Undamaged segments recoil after stretching. Chemically or thermally damaged recovery does not return just by cooling or drying.',
  },
  'faux-fur': {
    construction: 'Synthetic pile attached to a textile backing; this is a multi-material construction rather than a single fiber.',
    fiber: 'Long pile fibers may be polyester, acrylic, or modacrylic; backing composition also matters.',
    water: 'Surface finishes, pile, and backing determine wetting and water retention. A PET-only model cannot describe every faux fur.',
    heat: 'Heat can deform the pile or backing, but response depends on their actual polymers and finishes.',
    agitation: 'Long fibers can tangle, mat, and flatten through friction.',
    reversibility: 'Mechanical matting may persist; heat-damaged pile may not recover. This material was not profiled in the supplied reference.',
  },
}

export function benchObservation(id: ChemistryId, { heat, water, agitation }: Levers) {
  const profile = materialScience[id]
  const observations = [
    water > 35 ? profile.water : 'Limited water exposure: less hydration and swelling are modeled.',
    heat > 65 ? profile.heat : 'Lower heat exposure: fewer thermal changes are modeled.',
    agitation > 40 ? profile.agitation : 'Gentler movement limits surface friction and fiber migration.',
  ]
  if (id === 'wool') observations[2] = water > 35 && agitation > 40
    ? 'Moisture and agitation encourage scale interlocking; the modeled wool bundle becomes denser. Felting is generally irreversible.'
    : 'The modeled wool scales remain mostly separate; moisture and sufficient movement together promote interlocking.'
  if (id === 'spandex' && heat > 65) observations[1] = 'High heat reduces modeled elastic recovery: damaged chains/anchors no longer support recoil as well.'
  return observations.join(' ')
}
export function materialForOutcome(text: string, fabric = ''): ChemistryId {
  if (/dye|tint|indigo|fade|faded/i.test(text)) return 'denim'
  const value = `${fabric} ${text}`.toLowerCase()
  if (/wool|sweater|felt/i.test(value)) return 'wool'
  if (/silk|blouse/i.test(value)) return 'silk'
  if (/elastane|spandex|legging|elastic|stretch recovery/i.test(value)) return 'spandex'
  if (/nylon/i.test(value)) return 'nylon'
  if (/polyester/i.test(value)) return 'polyester'
  if (/linen|flax/i.test(value)) return 'linen'
  if (/leather/i.test(value)) return 'leather'
  if (/faux.fur/i.test(value)) return 'faux-fur'
  if (/denim|jeans/i.test(value)) return 'denim'
  return 'cotton'
}

export function predictFabricChange(id: ChemistryId, settings: { water: string; action: string; drying: string }) {
  const { water, action, drying } = settings
  const contributors = [`${water.toLowerCase()} water`, `${action.toLowerCase()} action`, drying.toLowerCase()]
  const hot = water === 'Hot' || drying === 'High heat'
  let change = `${chemistry[id].name} showed little visible change in this simplified trial.`
  let science = chemistry[id].plain
  if (id === 'leather') {
    change = 'The soaked leather may develop water marks, stiffness, or distortion.'
    science = 'Even a cold gentle wash can remove oils and disturb tanned collagen. Leather needs label-specific specialist care, not an ordinary laundry experiment.'
  } else if (id === 'wool' && action !== 'Gentle') {
    change = `Wool fibers caught together and the bundle became ${hot ? 'noticeably' : 'slightly'} denser.`
    science = 'Water and repeated movement allow directional friction between surface scales to interlock fibers. Heat can accelerate felting; it is not the same as breaking disulfide bonds or cotton relaxation.'
  } else if (id === 'wool' && drying === 'Hang dry' && !hot) {
    change = 'The wet wool may lengthen under its own weight when hung.'
    science = 'A wet knit needs support. Drying flat avoids gravity pulling the heavy garment out of shape.'
  } else if (id === 'wool' && hot) {
    change = 'Heat exposure increased the risk of a denser, smaller wool garment.'
    science = drying === 'High heat'
      ? 'Dryer tumbling adds movement even after a gentle wash. Heat, moisture, and friction together can promote generally irreversible felting.'
      : 'Hot wet exposure increases protein mobility and, if excessive, can denature and weaken keratin. Felting also requires sufficient friction and movement, not heat alone. Hanging wet wool can additionally stretch it.'
  } else if (id === 'spandex' && hot) {
    change = 'The spandex blend recovered less well after stretching.'
    science = 'Heat can degrade the elastic polymer network over repeated exposures. The garment may become looser rather than simply shrinking.'
  } else if (['polyester', 'nylon', 'faux-fur'].includes(id) && hot) {
    change = id === 'faux-fur' ? 'The faux-fur pile may curl, tangle, or flatten.' : `The ${chemistry[id].name.toLowerCase()} may develop heat-set creases or distortion.`
    science = 'Excessive heat increases chain mobility in these thermoplastic fibers. Exposure time, blend, and finish affect the amount of damage.'
  } else if (id === 'silk' && (hot || action !== 'Gentle')) {
    change = 'The silk surface may lose sheen or develop friction marks.'
    science = 'Wet fibroin has reduced strength. Heat and strong rubbing increase the chance of surface and structural damage.'
  } else if (['cotton', 'linen', 'denim'].includes(id) && hot) {
    change = `The ${chemistry[id].name.toLowerCase()} may relax into a smaller, more creased shape.`
    science = 'Moisture and heat allow manufacturing tension to relax. Hydrogen bonds can rearrange during wetting and drying; ordinary washing does not break the cellulose backbone.'
  } else if (id === 'denim' && action === 'Heavy') {
    change = 'The denim developed more surface fading in rubbed areas.'
    science = 'Abrasion removes some indigo-rich outer material from the yarn, exposing a paler cotton core.'
  } else if (id === 'faux-fur' && action === 'Heavy') {
    change = 'The long faux-fur pile became more tangled.'
    science = 'Mechanical friction entangles the long fibers even without high heat.'
  } else if (drying === 'Hang dry') {
    change = `The ${chemistry[id].name.toLowerCase()} dried without dryer heat; its size mostly held.`
  }
  if (id === 'denim' && hot && action === 'Heavy') {
    change += ' Rubbed areas may also fade.'
    science += ' Separately, abrasion removes indigo-rich surface material and exposes a paler core; color loss is not itself proof of major fiber-strength loss.'
  }
  if (['cotton', 'linen'].includes(id) && action === 'Heavy') {
    change += ' Surface wear is also possible.'
    science += id === 'linen'
      ? ' Rubbing can fuzz surfaces; repeated sharp folds can fatigue stiff flax fibers.'
      : ' Friction can fuzz or pill the surface without breaking the cellulose backbone throughout the fiber.'
  }
  science += ' This is a qualitative possibility, not a measured prediction: construction, dye, finish, exposure time, and care history affect the outcome.'
  return { change, contributors, science }
}

export function wettingObservation(id: ChemistryId, repellent: boolean) {
  return repellent
    ? 'A water-repellent finish can make the surface bead, even on absorbent fibers. Surface wetting is not the same as internal absorption; finish condition matters.'
    : materialScience[id].water
}

export function blendObservation(ids: readonly [ChemistryId, ChemistryId], firstPercent: number) {
  const percent = Math.max(0, Math.min(100, firstPercent))
  const components = ids.map((id, index) => ({ id, percent: index === 0 ? percent : 100 - percent }))
  const active = components.filter(component => component.percent > 0)
  const composition = components.map(component => `${component.percent}% ${chemistry[component.id].name}`).join(' / ')
  const response = (exposure: 'water' | 'heat' | 'agitation') => active
    .map(component => `${chemistry[component.id].name} (${component.percent}%): ${materialScience[component.id][exposure]}`).join(' ')
  const notes = ['Qualitative mechanisms, not arithmetic averages: yarn architecture, surface exposure, dyes, and finishes can outweigh composition. Care limits depend on the most vulnerable component for each hazard.']
  if (ids[0] === ids[1]) notes.push('Both slots contain the same material; changing their proportions does not create a new fiber chemistry.')
  if (active.some(component => component.id === 'leather')) notes.push('Leather plus textile is a material assembly, not a fiber blend; the percentages illustrate relative material amounts, not fibers spun together.')
  if (active.some(component => component.id === 'denim')) notes.push('Denim is a construction, usually cotton twill, not a distinct fiber. Its actual fiber content must be known before describing a fiber blend.')
  if (active.some(component => component.id === 'faux-fur')) notes.push('Faux fur already combines pile and backing; their actual polymers are needed to predict a mixed-material assembly.')
  if (active.some(component => component.id === 'spandex')) notes.push('Even a small elastane fraction can dominate elastic recovery; heat and chlorine can damage it.')
  if (active.some(component => component.id === 'wool')) notes.push('Other fibers do not eliminate wool scale-felting risk under moisture and agitation.')
  return { composition, water: response('water'), heat: response('heat'), agitation: response('agitation'), note: notes.join(' ') }
}

export type DyeSystem = 'Indigo' | 'Reactive' | 'Disperse' | 'Acid'
export function dyeObservation(system: DyeSystem, washes: number, rubbing: boolean, hot: boolean) {
  if (washes === 0) return 'Baseline: no wash exposure is modeled. Dye class and fixation quality affect what happens next.'
  const exposure = `${washes} illustrative wash cycles; ${rubbing ? 'more rubbing' : 'minimal rubbing'}; ${hot ? 'higher' : 'lower'} heat exposure.`
  const mechanism = system === 'Indigo'
    ? `${rubbing ? 'Abrasion wears away the indigo-rich ring and reveals a pale cotton core.' : 'With little rubbing, the indigo-rich ring is better retained; loose dye can still wash off.'} Oxidized indigo is poorly soluble. Dye loss and fiber wear are separate.`
    : system === 'Reactive'
      ? 'Properly fixed reactive dye is covalently bonded to cellulose. Unfixed/hydrolyzed dye may wash out early, then release tends to plateau; fixation quality matters.'
      : system === 'Disperse'
        ? `${hot ? 'Higher heat can promote migration/sublimation in susceptible dye systems.' : 'With lower heat, less heat-driven migration is expected.'} Disperse dye diffuses into PET and is physically retained, not covalently bonded like reactive dye.`
        : 'Acid dyes interact ionically with protein or polyamide sites in wool, silk, or nylon. Wash pH, fixation, heat, and friction influence color fastness.'
  return `${exposure} ${mechanism} No universal fading rate is implied.`
}

export function detergentObservation(stain: string, surfactant: boolean, protease: boolean, temperature: string, softener: boolean) {
  const parts = [
    surfactant
      ? 'Surfactants lower interfacial tension; oil-attracting tails and water-attracting heads help form micelles/emulsions that suspend oily soil for rinsing.'
      : 'Without surfactants, water alone has limited ability to disperse oily soil.',
  ]
  if (protease) {
    parts.push(stain === 'Egg'
      ? 'Protease hydrolyzes peptide bonds in egg protein; it can act even without surfactant, though overall cleaning differs.'
      : 'Protease targets protein, not the triglyceride fats in an oil stain; lipase is the enzyme that acts on fats.')
    parts.push('Active protease can also attack wool, silk, and leather proteins when dose, pH, temperature, time, and formulation permit. It does not digest PET or nylon as protein substrates.')
  } else if (stain === 'Egg') parts.push('Surfactants may loosen residue, but no protein-targeting enzyme is selected.')
  parts.push(temperature === 'Hot'
    ? 'Very hot water can set egg protein and deactivate some enzymes; higher heat also raises material/dye risks.'
    : temperature === 'Warm'
      ? 'Warm water can help oil dispersion and many enzyme formulations, if the care label allows it.'
      : 'Cold water limits heat exposure; cleaning and enzyme activity depend on formulation.')
  parts.push(softener ? 'Softener deposits a lubricating coating that can reduce towel absorbency or interfere with moisture-management finishes.' : 'No softener coating is added.')
  return parts.join(' ')
}
