/** Object-wise counts as labelled bars. `counts` is { label: number }. */
export default function CountList({ counts }) {
  const entries = Object.entries(counts || {})
  if (!entries.length) return null
  const max = Math.max(...entries.map(([, n]) => n))
  return (
    <ul className="space-y-3">
      {entries.map(([label, n]) => (
        <li key={label}>
          <div className="mb-1 flex justify-between text-sm"><span className="capitalize">{label}</span><span className="font-semibold">{n}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-raised">
            <div className="h-full rounded-full bg-gradient-to-r from-violet to-electric" style={{ width: `${(n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
