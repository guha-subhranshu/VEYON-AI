import { ArrowDown, ScanSearch } from 'lucide-react'
import DetectionIllustration from './DetectionIllustration.jsx'

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet/25 to-electric/20 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-muted">
            <ScanSearch size={15} className="text-violet-soft" /> See More. Detect Smarter.
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
            Turn Images Into{' '}
            <span className="bg-gradient-to-r from-violet-soft to-electric bg-clip-text text-transparent">Intelligence.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Detect objects, identify their locations, and track movement with intelligent computer vision.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#detect" className="btn-primary">Start Detecting</a>
            <a href="#features" className="btn-ghost">Explore Features <ArrowDown size={16} /></a>
          </div>
        </div>
        <DetectionIllustration />
      </div>
    </section>
  )
}
