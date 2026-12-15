import { Boxes, Gauge, Hash, ImageIcon, ScanSearch, Video } from 'lucide-react'

const features = [
  { icon: ScanSearch, title: 'AI Object Detection', text: 'A pretrained YOLO nano model finds and labels the objects in your picture.' },
  { icon: Hash, title: 'Intelligent Tracking', text: 'Objects in videos keep the same ID from frame to frame, using a lightweight matcher.' },
  { icon: Gauge, title: 'Confidence Scores', text: 'Every detection shows how sure the model is, as a percentage.' },
  { icon: Boxes, title: 'Object Counting', text: 'See the total and a count for each kind of object at a glance.' },
  { icon: ImageIcon, title: 'Image Processing', text: 'Upload JPG, PNG or WEBP files and download the annotated result.' },
  { icon: Video, title: 'Video Analysis', text: 'Process short MP4 clips and get back a video with boxes and tracking IDs.' },
]

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-20">
      <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to see what is in a frame</h2>
      <p className="mt-3 max-w-2xl text-muted">Practical computer vision that runs on a CPU, with no account and no setup.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <article key={title} className="card p-6">
            <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet/25 to-electric/25 text-violet-soft">
              <Icon size={22} />
            </span>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
