import { useEffect, useState } from 'react'
import { Download, Info, RotateCcw, Play } from 'lucide-react'
import Dropzone from './Dropzone.jsx'
import ErrorBanner from './ErrorBanner.jsx'
import Loader from './Loader.jsx'
import CountList from './CountList.jsx'
import Stat from './Stat.jsx'
import { LIMITS, detectVideo, videoUrl } from '../services/api.js'

export default function VideoTracker() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const reset = () => { setFile(null); setResult(null); setError(''); setLoading(false); setProgress(null) }

  const pick = (f) => {
    setResult(null); setError('')
    // Check duration in the browser first so people get instant feedback.
    const probe = document.createElement('video')
    const url = URL.createObjectURL(f)
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      URL.revokeObjectURL(url)
      if (probe.duration > LIMITS.videoSeconds + 0.5) {
        setError(`That clip is ${probe.duration.toFixed(0)} seconds long. The limit is ${LIMITS.videoSeconds} seconds.`)
      } else setFile(f)
    }
    probe.onerror = () => { URL.revokeObjectURL(url); setFile(f) } // let the server decide
    probe.src = url
  }

  const run = async () => {
    if (!file || loading) return
    setLoading(true); setError(''); setResult(null)
    try { setResult(await detectVideo(file, setProgress)) }
    catch (e) { setError(e.message) }
    finally { setLoading(false); setProgress(null) }
  }

  const src = result ? videoUrl(result.video_url) : null

  return (
    <div>
      <p className="mb-5 flex items-start gap-2 rounded-xl border border-line bg-bg/50 p-3.5 text-sm text-muted">
        <Info size={16} className="mt-0.5 shrink-0 text-electric" />
        Video processing is limited to short MP4 clips (up to {LIMITS.videoSeconds} seconds and {LIMITS.videoMB} MB) to keep the service lightweight. It can take a minute or more on a free server.
      </p>
      <ErrorBanner message={error} onClose={() => setError('')} />
      {!file ? (
        <Dropzone accept=".mp4,video/mp4" extensions={['.mp4']} maxMB={LIMITS.videoMB}
          title="Drop an MP4 video here" hint={`Up to ${LIMITS.videoSeconds} seconds and ${LIMITS.videoMB} MB`}
          onFile={pick} onReject={setError} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-black">
              {loading ? <div className="bg-bg"><Loader text="Detecting and tracking objects… this can take a while." progress={progress} /></div>
                : result ? <video key={src} src={src} controls playsInline className="max-h-[480px] w-full" />
                : <video src={preview} controls playsInline className="max-h-[480px] w-full" />}
            </div>
            <p className="text-sm text-muted">{result ? 'Showing processed video.' : `Preview: ${file.name}`}</p>
            {result && !result.browser_playable && (
              <p className="text-sm text-amber-400">Your browser may not play this file. Download it to watch in a media player.</p>
            )}
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" onClick={run} disabled={loading}><Play size={16} /> {result ? 'Process again' : 'Process Video'}</button>
              {result && <a className="btn-ghost" href={src} download="veyon-processed.mp4"><Download size={16} /> Download Processed Video</a>}
              <button className="btn-ghost" onClick={reset}><RotateCcw size={16} /> Reset</button>
            </div>
          </div>

          <aside className="rounded-2xl border border-line bg-bg/40 p-5" aria-live="polite">
            <h3 className="font-display text-lg font-semibold">Tracking summary</h3>
            {!result ? (
              <p className="mt-3 text-sm text-muted">Select Process Video to see tracked objects and IDs here.</p>
            ) : (
              <div className="mt-4 space-y-6">
                <div className="grid grid-cols-2 gap-3">
                  <Stat label="Unique objects" value={result.unique_objects} />
                  <Stat label="Duration" value={`${result.duration_seconds}s`} />
                </div>
                <p className="text-xs text-muted">Analysed {result.frames_analysed} of {result.frames_total} frames (detection runs on every {result.frame_stride} frames).</p>
                <CountList counts={result.counts} />
                {result.tracks.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">Tracking IDs</h4>
                    <ul className="max-h-56 space-y-1.5 overflow-auto pr-1 text-sm">
                      {result.tracks.map((t) => (
                        <li key={t.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2">
                          <span><span className="font-semibold text-violet-soft">#{t.id}</span> <span className="capitalize">{t.label}</span></span>
                          <span className="text-muted">{(t.max_confidence * 100).toFixed(0)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
