export default function About() {
  return (
    <section id="about" className="mx-auto max-w-4xl px-5 py-20">
      <h2 className="text-3xl font-bold sm:text-4xl">About VEYON AI</h2>
      <div className="mt-5 space-y-4 leading-relaxed text-muted">
        <p>
          VEYON AI is an internship-level computer vision project built for CodeAlpha. It uses a
          pretrained YOLOv8 nano model with OpenCV on a FastAPI backend, and a React interface on top.
        </p>
        <p>
          The model runs on a CPU and was not trained by us, so it only recognises the 80 everyday
          object classes it already knows. Video clips are kept short on purpose so the service stays
          lightweight and free to host.
        </p>
      </div>
    </section>
  )
}
