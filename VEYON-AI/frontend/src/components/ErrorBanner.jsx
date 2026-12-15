import { AlertTriangle, X } from 'lucide-react'

export default function ErrorBanner({ message, onClose }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-sm">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-400" />
      <p className="flex-1">{message}</p>
      <button onClick={onClose} aria-label="Dismiss error" className="text-muted hover:text-ink"><X size={16} /></button>
    </div>
  )
}
