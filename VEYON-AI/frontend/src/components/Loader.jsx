import { Loader2 } from 'lucide-react'

export default function Loader({ text, progress }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-center" role="status">
      <Loader2 size={34} className="animate-spin text-violet-soft" />
      <p className="font-semibold">{text}</p>
      {progress != null && progress < 100 && <p className="text-sm text-muted">Uploading… {progress}%</p>}
    </div>
  )
}
