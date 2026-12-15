import { useEffect, useState } from 'react'
import { Download, RotateCcw, ScanSearch } from 'lucide-react'
import Dropzone from './Dropzone.jsx'
import ErrorBanner from './ErrorBanner.jsx'
import Loader from './Loader.jsx'
import CountList from './CountList.jsx'
import Stat from './Stat.jsx'
import { LIMITS, detectImage } from '../services/api.js'

export default function ImageDetector() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {          // object URL lifecycle for the preview
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const reset = () => { setFile(null); setResult(null); setError(''); setLoading(false); setProgress(null) }
  const pick = (f) => { setFile(f); setResult(null); setError('') }

  const run = async () => {
    if (!file || loading) return
    setLoading(true); setError(''); setResult(null)
    try { setResult(await detectImage(file, setProgress)) }
    catch (e) { setError(e.message) }
    finally { setLoading(false); setProgress(null) }
  }

  const download = () => {
    if (!result || !file) return
    const a = document.createElement('a')
    a.href = result.image
    a.download = `veyon-${file.name.replace(/\.[^.]+$/, '')}.jpg`
    a.click()
  }

  return (
    <div>
      <ErrorBanner message={error} onClose={() => setError('')} />
      {!file ? (
        <Dropzone accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" extensions={['.jpg', '.jpeg', '.png', '.webp']}
          maxMB={LIMITS.imageMB} title="Drop an image here" hint={`JPG, PNG or WEBP, up to ${LIMITS.imageMB} MB`}
          onFile={pick} onReject={setError} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-bg/50">
              {loading ? <Loader text="Detecting objects…" progress={progress} />
                : <img src={result ? result.image : preview} alt={result ? 'Detection result with bounding boxes' : 'Uploaded preview'} className="mx-auto max-h-[480px] w-full object-contain" />}
            </div>
            <p className="text-sm text-muted">{result ? 'Showing detection result.' : `Preview: ${file.name}`}</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" onClick={run} disabled={loading}><ScanSearch size={16} /> {result ? 'Detect again' : 'Detect Objects'}</button>
              {result && <button className="btn-ghost" onClick={download}><Download size={16} /> Download Result</button>}
              <button className="btn-ghost" onClick={reset}><RotateCcw size={16} /> Reset</button>
            </div>
          </div>

          <aside className="rounded-2xl border border-line bg-bg/40 p-5" aria-live="polite">
            <h3 className="font-display text-lg font-semibold">Detection summary</h3>
            {!result ? (
              <p className="mt-3 text-sm text-muted">Select Detect Objects to see counts and confidence scores here.</p>
            ) : result.total_objects === 0 ? (
              <p className="mt-3 text-sm text-muted">No objects were found above the confidence threshold. Try a clearer image.</p>
            ) : (
              <div className="mt-4 space-y-6">
                <Stat label="Total objects detected" value={result.total_objects} />
                <CountList counts={result.counts} />
                <div>
                  <h4 className="mb-2 text-sm font-semibold">Confidence scores</h4>
                  <ul className="max-h-56 space-y-1.5 overflow-auto pr-1 text-sm">
                    {result.detections.map((d, i) => (
                      <li key={i} className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2">
                        <span className="capitalize">{d.label}</span>
                        <span className="font-semibold text-violet-soft">{(d.confidence * 100).toFixed(0)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
