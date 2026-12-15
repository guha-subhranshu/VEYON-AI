export default function Logo({ size = 32 }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="vg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8B5CF6" /><stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="rgb(var(--raised))" />
        <path d="M6 8h4l6 14 6-14h4L18 26h-4z" fill="url(#vg)" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight">VEYON <span className="text-violet-soft">AI</span></span>
    </span>
  )
}
