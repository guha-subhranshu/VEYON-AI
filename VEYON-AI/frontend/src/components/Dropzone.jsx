import { useRef, useState } from 'react'
import { UploadCloud } from 'lucide-react'

/** Click or drag-and-drop file picker with client-side type and size checks. */
export default function Dropzone({ accept, extensions, maxMB, title, hint, onFile, onReject, disabled }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)

  const handle = (file) => {
    if (!file) return
    const ext = '.' + file.name.split('.').pop().toLowerCase()
    if (!extensions.includes(ext)) return onReject(`Unsupported file type. Please upload ${extensions.join(', ')}.`)
    if (file.size > maxMB * 1024 * 1024) return onReject(`That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${maxMB} MB.`)
    onFile(file)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) handle(e.dataTransfer.files?.[0]) }}
      className={`flex min-h-[260px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${over ? 'border-violet bg-violet/10' : 'border-line bg-bg/40'}`}
    >
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet/25 to-electric/25 text-violet-soft"><UploadCloud size={28} /></span>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1}
        onChange={(e) => { handle(e.target.files?.[0]); e.target.value = '' }} />
      <button type="button" className="btn-primary mt-5" disabled={disabled} onClick={() => input.current?.click()}>Choose file</button>
    </div>
  )
}
