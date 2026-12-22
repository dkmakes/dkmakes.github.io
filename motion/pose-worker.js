// Pose recognition worker (MediaPipe Pose Landmarker).
// Runs off the main thread so the page never freezes while the engine starts or works.
// Only joint positions leave this worker; camera frames are closed right after use.
import { PoseLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const MODELS = {
  lite: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
  full: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task",
};

let landmarker = null;
let fileset = null;
const say = (text) => self.postMessage({ type: "stage", text });

async function fetchModel(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("MODEL_HTTP_" + res.status);
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !res.body.getReader) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    say("Loading 2/3… " + (total ? Math.round(got / total * 100) + "%" : (got / 1e6).toFixed(1) + " MB"));
  }
  const buf = new Uint8Array(got); let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.length; }
  return buf;
}

self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === "init") {
    try {
      if (landmarker) { landmarker.close(); landmarker = null; }
      say("Loading 1/3…");
      if (!fileset) fileset = await FilesetResolver.forVisionTasks(WASM_URL, true); // module build: this worker is an ES module
      say("Loading 2/3…");
      const buf = await fetchModel(MODELS[m.model] || MODELS.lite);
      say("Loading 3/3…");
      landmarker = await PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetBuffer: buf, delegate: m.delegate || "CPU" },
        // Chrome on iPhone is mistaken for an old Safari and would ask for a page canvas, which a worker does not have: hand one over
        canvas: new OffscreenCanvas(1, 1),
        runningMode: "VIDEO", numPoses: 1,
        minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
      });
      self.postMessage({ type: "ready" });
    } catch (err) {
      self.postMessage({ type: "error", message: String(err && err.message || err) });
    }
  } else if (m.type === "frame") {
    const bitmap = m.bitmap;
    try {
      if (!landmarker) { self.postMessage({ type: "result", id: m.id, landmarks: null, ms: 0 }); return; }
      const t0 = performance.now();
      const res = landmarker.detectForVideo(bitmap, m.ts);
      const ms = performance.now() - t0;
      const lm = res.landmarks && res.landmarks[0];
      const out = lm ? lm.map((p) => ({ x: p.x, y: p.y, v: p.visibility ?? 1 })) : null;
      const wl = res.worldLandmarks && res.worldLandmarks[0];
      const world = wl ? wl.map((p) => ({ x: p.x, y: p.y, z: p.z })) : null;   // metres, origin between the hips
      self.postMessage({ type: "result", id: m.id, landmarks: out, world, ms });
    } catch (err) {
      self.postMessage({ type: "result", id: m.id, landmarks: null, ms: 0, error: String(err && err.message || err) });
    } finally {
      if (bitmap && bitmap.close) bitmap.close();
    }
  }
};
