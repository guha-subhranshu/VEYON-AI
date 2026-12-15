"""Lightweight tracker: greedy IoU matching with a centroid-distance fallback.

No Deep SORT, no Kalman filter. For each new set of detections we:
  1. score every (existing track, detection) pair of the SAME class by IoU,
  2. match the best pairs first (IoU >= iou_threshold),
  3. try remaining pairs by centroid distance (relative to box size),
  4. start new tracks for unmatched detections,
  5. drop tracks that were not seen for `max_age` detection rounds.
"""
from dataclasses import dataclass, field


def iou(a: list[float], b: list[float]) -> float:
    ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])
    ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)
    if inter <= 0:
        return 0.0
    area_a = (a[2] - a[0]) * (a[3] - a[1])
    area_b = (b[2] - b[0]) * (b[3] - b[1])
    return inter / (area_a + area_b - inter + 1e-9)


def _centroid(b: list[float]) -> tuple[float, float]:
    return (b[0] + b[2]) / 2, (b[1] + b[3]) / 2


@dataclass
class Track:
    track_id: int
    class_id: int
    label: str
    bbox: list[float]
    confidence: float
    missed: int = 0
    hits: int = 1
    best_confidence: float = 0.0
    history: list = field(default_factory=list)  # kept short; handy for debugging

    def update(self, det: dict) -> None:
        self.bbox = det["bbox"]
        self.confidence = det["confidence"]
        self.best_confidence = max(self.best_confidence, det["confidence"])
        self.missed = 0
        self.hits += 1


class CentroidIoUTracker:
    def __init__(self, iou_threshold: float = 0.25, max_distance_ratio: float = 0.75,
                 max_age: int = 6) -> None:
        self.iou_threshold = iou_threshold
        self.max_distance_ratio = max_distance_ratio
        self.max_age = max_age
        self._next_id = 1
        self.tracks: dict[int, Track] = {}
        self.all_tracks: dict[int, Track] = {}  # every track ever created (for the summary)

    def update(self, detections: list[dict]) -> list[dict]:
        """Take this round's detections, return them with a 'track_id' added."""
        tids = list(self.tracks.keys())
        pairs: list[tuple[float, int, int]] = []  # (score, track idx, det idx)

        # Pass 1: IoU
        for ti, tid in enumerate(tids):
            t = self.tracks[tid]
            for di, d in enumerate(detections):
                if d["class_id"] != t.class_id:
                    continue
                score = iou(t.bbox, d["bbox"])
                if score >= self.iou_threshold:
                    pairs.append((score, ti, di))
        pairs.sort(reverse=True)

        used_t, used_d = set(), set()
        assigned: dict[int, int] = {}  # det idx -> track id
        for _, ti, di in pairs:
            if ti in used_t or di in used_d:
                continue
            used_t.add(ti); used_d.add(di); assigned[di] = tids[ti]

        # Pass 2: centroid distance for what is left (fast movers / low overlap)
        fallback: list[tuple[float, int, int]] = []
        for ti, tid in enumerate(tids):
            if ti in used_t:
                continue
            t = self.tracks[tid]
            tc = _centroid(t.bbox)
            size = max(t.bbox[2] - t.bbox[0], t.bbox[3] - t.bbox[1], 1.0)
            for di, d in enumerate(detections):
                if di in used_d or d["class_id"] != t.class_id:
                    continue
                dc = _centroid(d["bbox"])
                dist = ((tc[0] - dc[0]) ** 2 + (tc[1] - dc[1]) ** 2) ** 0.5
                if dist <= self.max_distance_ratio * size:
                    fallback.append((dist / size, ti, di))
        fallback.sort()
        for _, ti, di in fallback:
            if ti in used_t or di in used_d:
                continue
            used_t.add(ti); used_d.add(di); assigned[di] = tids[ti]

        # Apply matches, create new tracks, age the rest
        out: list[dict] = []
        for di, d in enumerate(detections):
            if di in assigned:
                track = self.tracks[assigned[di]]
                track.update(d)
            else:
                track = Track(self._next_id, d["class_id"], d["label"], d["bbox"],
                              d["confidence"], best_confidence=d["confidence"])
                self.tracks[track.track_id] = track
                self.all_tracks[track.track_id] = track
                self._next_id += 1
            out.append({**d, "track_id": track.track_id})

        matched_ids = set(assigned.values())
        for tid in list(self.tracks.keys()):
            if tid in matched_ids:
                continue
            # tracks created this round are in `out`; skip them
            if any(o["track_id"] == tid for o in out):
                continue
            self.tracks[tid].missed += 1
            if self.tracks[tid].missed > self.max_age:
                del self.tracks[tid]
        return out
