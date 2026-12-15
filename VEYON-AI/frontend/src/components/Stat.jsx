export default function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-line bg-bg/50 p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold">{value}</p>
    </div>
  )
}
