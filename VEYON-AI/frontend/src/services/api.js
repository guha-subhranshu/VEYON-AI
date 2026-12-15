import axios from 'axios'

// Production builds must set VITE_API_BASE_URL; localhost is only a development fallback.
export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '')
).replace(/\/$/, '')

export const LIMITS = { imageMB: 5, videoMB: 15, videoSeconds: 15 }

const client = axios.create({ baseURL: API_BASE, timeout: 300000 }) // video can take a while

/** Turn any axios failure into a message a person can act on. */
function toError(err) {
  if (!API_BASE) {
    return new Error('The backend URL is not configured. Set VITE_API_BASE_URL and redeploy the frontend.')
  }
  if (err.response) {
    const d = err.response.data?.detail
    const msg = typeof d === 'string' ? d : Array.isArray(d) ? d.map((x) => x.msg).join(', ') : null
    return new Error(msg || `The server returned an error (${err.response.status}).`)
  }
  if (err.code === 'ECONNABORTED') {
    return new Error('Processing took too long and timed out. Try a shorter or smaller file.')
  }
  return new Error(
    'Cannot reach the VEYON AI backend. It may be starting up (free servers sleep when idle) — wait about a minute and try again.'
  )
}

async function upload(path, file, onProgress) {
  const form = new FormData()
  form.append('file', file)
  try {
    const { data } = await client.post(path, form, {
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })
    return data
  } catch (err) {
    throw toError(err)
  }
}

export const detectImage = (file, onProgress) => upload('/api/detect/image', file, onProgress)
export const detectVideo = (file, onProgress) => upload('/api/detect/video', file, onProgress)
export const videoUrl = (path) => `${API_BASE}${path}`

export async function getHealth() {
  try {
    const { data } = await client.get('/api/health', { timeout: 8000 })
    return data
  } catch {
    return null
  }
}
