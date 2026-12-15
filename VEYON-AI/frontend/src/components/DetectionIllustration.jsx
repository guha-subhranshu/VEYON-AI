/** Decorative illustration of what detection looks like. It is NOT a real result. */
export default function DetectionIllustration() {
  const boxes = [
    { x: 38, y: 92, w: 70, h: 120, label: 'person', c: '#A78BFA' },
    { x: 150, y: 128, w: 150, h: 84, label: 'car', c: '#60A5FA' },
    { x: 238, y: 52, w: 46, h: 52, label: 'traffic light', c: '#F472B6' },
  ]
  return (
    <figure className="card relative overflow-hidden p-3" aria-label="Illustration of object detection with labelled boxes">
      <svg viewBox="0 0 340 250" className="w-full rounded-xl" role="img">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1B2150" /><stop offset="1" stopColor="#2B2366" />
          </linearGradient>
        </defs>
        <rect width="340" height="250" fill="url(#sky)" />
        <rect y="206" width="340" height="44" fill="#12162F" />
        <rect x="60" y="226" width="40" height="4" rx="2" fill="#3A4170" /><rect x="170" y="226" width="40" height="4" rx="2" fill="#3A4170" /><rect x="280" y="226" width="40" height="4" rx="2" fill="#3A4170" />
        {/* simple shapes standing in for a street scene */}
        <rect x="258" y="104" width="6" height="104" fill="#3A4170" />
        <rect x="246" y="58" width="30" height="46" rx="6" fill="#262C5C" />
        <circle cx="261" cy="70" r="5" fill="#F87171" /><circle cx="261" cy="82" r="5" fill="#FBBF24" opacity=".4" /><circle cx="261" cy="94" r="5" fill="#34D399" opacity=".4" />
        <circle cx="73" cy="110" r="13" fill="#5B64A8" /><rect x="56" y="126" width="34" height="62" rx="14" fill="#5B64A8" /><rect x="58" y="186" width="12" height="26" fill="#454D88" /><rect x="76" y="186" width="12" height="26" fill="#454D88" />
        <rect x="156" y="158" width="138" height="38" rx="14" fill="#6C77C4" /><rect x="184" y="136" width="82" height="30" rx="12" fill="#7C86D2" />
        <circle cx="188" cy="198" r="13" fill="#151A38" /><circle cx="266" cy="198" r="13" fill="#151A38" />
        {boxes.map((b) => (
          <g key={b.label}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="3" fill="none" stroke={b.c} strokeWidth="2.5" />
            <rect x={b.x} y={b.y - 18} width={b.label.length * 6.6 + 14} height="18" rx="3" fill={b.c} />
            <text x={b.x + 7} y={b.y - 5} fontSize="10.5" fontWeight="700" fill="#14102A" fontFamily="Manrope, sans-serif">{b.label}</text>
          </g>
        ))}
        <g className="scan-line" style={{ '--scan-h': '200px' }}>
          <rect x="0" y="10" width="340" height="2" fill="#8B5CF6" opacity=".7" />
        </g>
      </svg>
    </figure>
  )
}
