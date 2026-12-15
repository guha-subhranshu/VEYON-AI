# VEYON AI — See More. Detect Smarter.

VEYON AI is an object detection and tracking web app. Upload an image or a short MP4 video and it finds the objects in it, draws bounding boxes, shows confidence scores, and (for video) gives each object a tracking ID.

It uses a **pretrained YOLOv8 nano** model on **CPU** with **OpenCV**. There is no training, no GPU, no database and no login.

Repository name: `CodeAlpha_ObjectDetectionAndTracking` · Internship project for **CodeAlpha**.

## Features

- **Image detection:** drag and drop JPG, PNG or WEBP; get the annotated image, total count, per-class counts, confidence scores, and a download button.
- **Video tracking:** upload a short MP4; get an annotated video with boxes, class names, confidence and tracking IDs, plus a summary of unique objects.
- Light/dark theme, responsive layout, clear error messages (including "backend unreachable").
- Results always come from the model. Nothing is hardcoded or faked.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Lucide React, Axios |
| Backend | Python 3.11, FastAPI, Uvicorn, OpenCV (headless), Ultralytics YOLO, NumPy, Pydantic |
| Deployment | Vercel (frontend), Render (backend), GitHub |

## Screenshots

Add your own after running the app:

```
docs/screenshot-home.png
docs/screenshot-image-detection.png
docs/screenshot-video-tracking.png
```

## Project structure

```
VEYON-AI/
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/   (Navbar, Hero, Dashboard, ImageDetector, VideoTracker, ...)
│   │   ├── pages/Home.jsx
│   │   ├── services/api.js     <- all backend calls
│   │   ├── App.jsx, main.jsx, index.css
│   ├── package.json, vite.config.js, tailwind.config.js, vercel.json, .env.example
├── backend/
│   ├── app/
│   │   ├── routes/      health.py, image.py, video.py
│   │   ├── services/    detector.py (YOLO), tracker.py (IoU + centroid)
│   │   ├── core/        config.py (env vars), utils.py (uploads, temp files)
│   │   └── main.py
│   ├── requirements.txt, render.yaml, .env.example
├── .gitignore
└── README.md
```

## How detection works

1. The image is decoded with OpenCV and shrunk if its longest side is over 1280 px.
2. YOLOv8n runs on the CPU and returns boxes, class IDs and confidence scores. Anything below `CONFIDENCE_THRESHOLD` (default 0.35) is dropped.
3. Boxes and labels are drawn onto the image, which is sent back as a base64 JPEG along with the counts.

The model weights (`yolov8n.pt`, about 6 MB) are **downloaded automatically by Ultralytics the first time the backend starts**, so the first start needs internet access. Weights are not stored in this repository.

## How tracking works

The tracker (`backend/app/services/tracker.py`) is intentionally simple:

1. Frames are resized to 640 px wide, and YOLO runs on every 3rd frame (`VIDEO_FRAME_STRIDE`).
2. Each new detection is compared with the existing tracks of the **same class**. Pairs are matched by **IoU** (box overlap), best first.
3. Leftover pairs are matched by **centroid distance** relative to box size, which helps with fast-moving objects.
4. Unmatched detections start new tracks; tracks not seen for 6 detection rounds are dropped.
5. Frames between detections reuse the latest boxes, so the output video stays smooth.

Limits of this approach: IDs can switch when objects cross or are hidden for a while, because there is no motion model or appearance matching (that is what Deep SORT adds, and it is deliberately not used here).

## Local setup

You need **Python 3.11**, **Node.js 18+** and **Git**.

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # optional; defaults work
uvicorn app.main:app --reload --port 8000
```

The first install downloads PyTorch (large). Open http://localhost:8000/api/health. `model_loaded` becomes `true` once the weights are downloaded and loaded. API docs are at http://localhost:8000/docs.

The backend reads `backend/.env` automatically if it exists (real environment variables take priority).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development the app talks to `http://localhost:8000` automatically.

### 3. Test it

- **Image:** open the *Image Detection* tab, drop a photo with people, cars or pets, press **Detect Objects**. You should see boxes, counts and confidence scores, and be able to download the result.
- **Video:** open the *Video Tracking* tab, drop an MP4 of 15 seconds or less (under 15 MB), press **Process Video**. Wait for processing, then play or download the result.

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Status and whether the model is loaded |
| GET | `/api/model-info` | Model name, device, class list, limits |
| POST | `/api/detect/image` | Form field `file`. Returns `image` (base64 data URL), `total_objects`, `counts`, `detections` |
| POST | `/api/detect/video` | Form field `file`. Returns `video_url`, `unique_objects`, `counts`, `tracks`, frame info |
| GET | `/api/video/{job_id}` | Download or stream a processed video (kept about 10 minutes) |

Errors return JSON like `{"detail": "File is too large. The limit is 5 MB."}`.

## Environment variables

**Backend** (`backend/.env.example`)

| Name | Default | Meaning |
|---|---|---|
| `MODEL_NAME` | `yolov8n.pt` | Pretrained model to load |
| `CONFIDENCE_THRESHOLD` | `0.35` | Minimum confidence |
| `MAX_IMAGE_SIZE_MB` | `5` | Image upload limit |
| `MAX_VIDEO_SIZE_MB` | `15` | Video upload limit |
| `MAX_VIDEO_DURATION` | `15` | Seconds |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontends |

Optional tuning: `VIDEO_FRAME_STRIDE` (3), `VIDEO_MAX_WIDTH` (640), `IMAGE_MAX_SIDE` (1280), `INFERENCE_SIZE` (640), `RESULT_TTL_SECONDS` (600).

**Frontend** (`frontend/.env.example`)

| Name | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Your Render backend URL. Required for production builds. |

## Upload to GitHub

```bash
cd VEYON-AI
git init
git add .
git commit -m "Initial commit: VEYON AI"
git branch -M main
git remote add origin https://github.com/<your-username>/CodeAlpha_ObjectDetectionAndTracking.git
git push -u origin main
```

Create the empty repository `CodeAlpha_ObjectDetectionAndTracking` on GitHub first (no README, no .gitignore).

## Deploy the backend on Render

1. On https://render.com choose **New → Web Service** and connect your GitHub repository.
2. Set **Root Directory** to `backend` and **Runtime** to Python.
3. Build command: `pip install --upgrade pip && pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Under **Environment**, set `PYTHON_VERSION=3.11.9` and the variables from the table above. Set `CORS_ORIGINS` to your Vercel URL (you can add several, comma-separated, e.g. `https://your-app.vercel.app,http://localhost:5173`).
6. Deploy, then copy the service URL (for example `https://veyon-ai-backend.onrender.com`).

You can also use the included `backend/render.yaml` as a Blueprint.

**Honest free-tier notes**
- Free services **sleep after inactivity**; the first request can take a minute or more.
- Free instances have about **512 MB RAM**. PyTorch plus YOLO is tight. Image detection should work, but if the service runs out of memory you may need a paid instance.
- Video processing is CPU-heavy and slow on a free instance, and requests may time out. **Do not expect video to work reliably on the free tier.** Image detection is the primary feature.
- Storage is temporary. Processed videos are deleted after about 10 minutes and on restart.
- The model weights are downloaded on every fresh start, which adds to cold-start time.
- `requirements.txt` points pip at PyTorch's CPU wheel index to avoid downloading the huge CUDA build.

## Deploy the frontend on Vercel

1. On https://vercel.com choose **Add New → Project** and import the GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add the environment variable `VITE_API_BASE_URL` = your Render URL (no trailing slash).
5. Deploy. If you change the variable later, **redeploy** (Vite bakes it in at build time).
6. Go back to Render and make sure `CORS_ORIGINS` contains your final Vercel URL.

## Known limitations

- Only the 80 classes of the pretrained COCO model are recognised (it is not trained on your own objects).
- Tracking is simple: IDs may switch after long occlusions or crossings.
- Video is limited to short MP4 clips, processed synchronously (the browser waits for the result).
- Boxes in video are reused between analysed frames, so fast motion can look slightly behind.
- Videos are re-encoded to H.264 using the ffmpeg binary from `imageio-ffmpeg`. If that fails, the OpenCV output is returned and may not play in every browser (it can still be downloaded).
- One inference runs at a time on the server.

## Future improvements

- Background job queue with progress for longer videos.
- Stronger tracking (Kalman filter or ByteTrack).
- Class filter and adjustable confidence slider in the UI.
- Optional webcam mode.
- Screenshots and automated tests.
