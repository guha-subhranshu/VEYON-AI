import { useEffect, useState } from 'react'
import { Image as ImageIcon, Video, WifiOff } from 'lucide-react'
import ImageDetector from './ImageDetector.jsx'
import VideoTracker from './VideoTracker.jsx'
import { getHealth } from '../services/api.js'

const tabs = [
  { id: 'image', label: 'Image Detection', icon: ImageIcon },
  { id: 'video', label: 'Video Tracking', icon: Video },
]

export default function Dashboard() {
  const [tab, setTab] = useState('image')
  const [backend, setBackend] = useState('checking') // checking | up | down
  const [modelError, setModelError] = useState('')

  useEffect(() => {
    let active = true
    let timer = null

    const check = async () => {
      const h = await getHealth()
      if (!active) return
      if (h) {
        setBackend('up')
        setModelError(h.model_error || '')
      } else {
        setBackend('down')
        setModelError('')
        timer = setTimeout(check, 5000)
      }
    }

    check()
    return () => {
      active = false
      if (timer) clearTimeout(timer)
    }
  }, [])

  return (
    <section id="detect" className="mx-auto max-w-6xl px-5 pb-8 pt-4">
      <div className="card p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div role="tablist" aria-label="Detection mode" className="inline-flex rounded-xl border border-line bg-bg/60 p-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === id ? 'bg-gradient-to-r from-violet to-electric text-white' : 'text-muted hover:text-ink'}`}>
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
          {backend === 'down' && (
            <p className="inline-flex items-center gap-2 text-sm text-amber-400" role="status">
              <WifiOff size={15} /> Backend not responding. It may be waking up; retrying automatically…
            </p>
          )}
          {backend === 'up' && modelError && (
            <p className="inline-flex items-center gap-2 text-sm text-amber-400" role="status">
              <WifiOff size={15} /> AI model failed to load: {modelError}
            </p>
          )}
        </div>
        {/* Both stay mounted so switching tabs keeps your work */}
        <div hidden={tab !== 'image'}><ImageDetector /></div>
        <div hidden={tab !== 'video'}><VideoTracker /></div>
      </div>
    </section>
  )
}
