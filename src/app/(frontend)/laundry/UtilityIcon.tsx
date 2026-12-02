export default function UtilityIcon({ name }: { name: 'home' | 'reset' | 'journal' }) {
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return <svg className="utility-icon" viewBox="0 0 24 24" aria-hidden="true">
    {name === 'home' && <><path {...line} d="m3.5 10.8 8.5-7 8.5 7" /><path {...line} d="M5.8 9.2v10.3h12.4V9.2M9.5 19.5v-6.2h5v6.2" /></>}
    {name === 'reset' && <><path {...line} d="M4.7 9A8 8 0 1 1 4 14.4" /><path {...line} d="M4.7 4.8V9h4.2" /></>}
    {name === 'journal' && <><rect {...line} x="3.5" y="4" width="17" height="16" rx="2" /><path {...line} d="M8.5 4v16M11.8 8h5.3M11.8 12h5.3M11.8 16h3.5" /></>}
  </svg>
}
