const steps = [
  { title: 'Upload Image or Video', text: 'Drop a file onto the dashboard or pick one from your device.' },
  { title: 'AI Detects Objects', text: 'YOLO scans the image, or sampled video frames, for known objects.' },
  { title: 'Tracking IDs Are Assigned', text: 'In videos, each object gets an ID that follows it between frames.' },
  { title: 'View and Download Results', text: 'Review the counts and confidence scores, then save the annotated file.' },
]

export default function HowItWorks() {
  return (
    <section className="border-y border-line bg-surface/60">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-line bg-bg p-6">
              <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet to-electric font-display text-sm font-bold text-white">{i + 1}</span>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
