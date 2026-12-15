import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            See More. Detect Smarter. Object detection and tracking for images and short videos.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Built with</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">React, Vite, Tailwind CSS, Lucide, Axios, FastAPI, OpenCV, Ultralytics YOLO.</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Acknowledgement</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">Created as a CodeAlpha internship project: Object Detection and Tracking.</p>
        </div>
      </div>
      <p className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} VEYON AI. All rights reserved.</p>
    </footer>
  )
}
