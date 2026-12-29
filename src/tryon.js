// ---------- Try it on me ----------
// Face tracking: MediaPipe Face Landmarker (Apache 2.0) https://github.com/google-ai-edge/mediapipe
// Everything runs in the browser. The photo is never uploaded.
const TRYON = (() => {
  const VER = "1.5.0";
  const BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
  const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
  let landmarkerP = null;

  function load() {
    if (!landmarkerP) {
      landmarkerP = (async () => {
        const { FilesetResolver, FaceLandmarker } = await import(`${BASE}/vision_bundle.mjs`);
        const fileset = await FilesetResolver.forVisionTasks(`${BASE}/wasm`);
        const opts = delegate => ({ baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: "IMAGE", numFaces: 1 });
        try { return await FaceLandmarker.createFromOptions(fileset, opts("GPU")); }
        catch (e) { return await FaceLandmarker.createFromOptions(fileset, opts("CPU")); }
      })().catch(e => { landmarkerP = null; throw e; });
    }
    return landmarkerP;
  }

  async function detect(source) {
    const lm = await load();
    const res = lm.detect(source);
    return res && res.faceLandmarks && res.faceLandmarks[0] ? res.faceLandmarks[0] : null;
  }

  // Landmark indices from the MediaPipe face mesh
  const LIPS_OUT = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
  const LIPS_IN = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
  const EYES = [
    { lid: [33, 246, 161, 160, 159, 158, 157, 173, 133], brow: [46, 53, 52, 65, 55] },
    { lid: [263, 466, 388, 387, 386, 385, 384, 398, 362], brow: [276, 283, 282, 295, 285] },
  ];
  const CHEEKS = [{ c: 50, edge: 234 }, { c: 280, edge: 454 }];

  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Brow height at a given x, by interpolating along the brow points
  function browYAt(brow, x) {
    const pts = [...brow].sort((a, b) => a.x - b.x);
    if (x <= pts[0].x) return pts[0].y;
    if (x >= pts[pts.length - 1].x) return pts[pts.length - 1].y;
    for (let i = 0; i < pts.length - 1; i++) {
      if (x >= pts[i].x && x <= pts[i + 1].x) {
        const t = (x - pts[i].x) / (pts[i + 1].x - pts[i].x || 1);
        return pts[i].y + (pts[i + 1].y - pts[i].y) * t;
      }
    }
    return pts[0].y;
  }

  function polyPath(ctx, pts, dx = 0) {
    ctx.moveTo(pts[0].x + dx, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + dx, pts[i].y);
    ctx.closePath();
  }

  // Draw a soft-edged shape on its own layer. The shape is drawn small and scaled back up,
  // which feathers its edges in every browser (Safari has no canvas blur filter).
  function softLayer(w, h, soft, draw) {
    const s = Math.max(1, soft);
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(w / s)); small.height = Math.max(1, Math.round(h / s));
    const sc = small.getContext("2d");
    sc.scale(small.width / w, small.height / h); sc.fillStyle = "#000";
    draw(sc, 0);
    const layer = document.createElement("canvas"); layer.width = w; layer.height = h;
    const c = layer.getContext("2d");
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    // Two passes at different sizes give a smoother falloff than one
    const mid = document.createElement("canvas");
    mid.width = Math.max(1, Math.round(w / Math.sqrt(s))); mid.height = Math.max(1, Math.round(h / Math.sqrt(s)));
    const mc = mid.getContext("2d"); mc.imageSmoothingEnabled = true; mc.imageSmoothingQuality = "high";
    mc.drawImage(small, 0, 0, mid.width, mid.height);
    c.drawImage(mid, 0, 0, w, h);
    return layer;
  }
  function tint(layer, color) {
    const c = layer.getContext("2d");
    c.globalCompositeOperation = "source-in"; c.fillStyle = color; c.fillRect(0, 0, layer.width, layer.height);
    return layer;
  }
  function blend(ctx, layer, mode, alpha) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(layer, 0, 0); ctx.restore();
  }

  // colors: { lips, blush, eyes } as hex (or null to skip); amount: 0..1
  function render(canvas, img, landmarks, colors, amount) {
    const w = canvas.width, h = canvas.height, ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    if (!landmarks || amount <= 0) return;
    const P = i => ({ x: landmarks[i].x * w, y: landmarks[i].y * h });
    const faceW = dist(P(234), P(454));

    if (colors.eyes) {
      const eyeW = dist(P(33), P(133));
      const layer = tint(softLayer(w, h, Math.max(1.5, eyeW * 0.09), (c, dx) => {
        for (const eye of EYES) {
          const lid = eye.lid.map(P), brow = eye.brow.map(P);
          // Shade from the lash line up toward the brow, highest at the outer corner
          const raised = lid.map((p, i) => {
            const t = 0.62 - (i / (lid.length - 1)) * 0.2;
            return lerp(p, { x: p.x, y: browYAt(brow, p.x) }, t);
          });
          // Extend slightly past the outer corner for a soft wing
          const outer = lid[0], next = lid[1];
          const wing = { x: outer.x + (outer.x - next.x) * 1.4, y: outer.y - eyeW * 0.12 };
          c.beginPath(); polyPath(c, [wing, ...lid, ...raised.reverse()], dx); c.fill();
        }
      }), colors.eyes);
      blend(ctx, layer, "multiply", 0.75 * amount);
      blend(ctx, layer, "color", 0.3 * amount);
    }

    if (colors.blush) {
      const layer = document.createElement("canvas"); layer.width = w; layer.height = h;
      const c = layer.getContext("2d");
      for (const ch of CHEEKS) {
        const center = lerp(P(ch.c), P(ch.edge), 0.25), r = faceW * 0.15;
        const g = c.createRadialGradient(center.x, center.y, 0, center.x, center.y, r);
        g.addColorStop(0, colors.blush + "cc"); g.addColorStop(0.5, colors.blush + "66"); g.addColorStop(1, colors.blush + "00");
        c.fillStyle = g; c.beginPath(); c.ellipse(center.x, center.y, r, r * 0.8, 0, 0, Math.PI * 2); c.fill();
      }
      blend(ctx, layer, "soft-light", 0.75 * amount);
      blend(ctx, layer, "multiply", 0.18 * amount);
    }

    if (colors.lips) {
      const outer = LIPS_OUT.map(P), inner = LIPS_IN.map(P);
      const layer = tint(softLayer(w, h, Math.max(1.5, faceW * 0.008), (c, dx) => {
        c.beginPath(); polyPath(c, outer, dx); polyPath(c, inner, dx); c.fill("evenodd");
      }), colors.lips);
      blend(ctx, layer, "color", 0.8 * amount);
      blend(ctx, layer, "multiply", 0.45 * amount);
      blend(ctx, layer, "source-over", 0.12 * amount);
    }
  }

  return { load, detect, render };
})();
