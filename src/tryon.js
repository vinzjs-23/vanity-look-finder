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
  // Eye regions use the mesh's own rings around each eye (lash line → crease → under the brow).
  // These points sit on the 3D face, so they follow head tilt and turn instead of assuming "up".
  const EYES = [
    { outer: 33, inner: 133, wing: 226,
      lid:    [33, 246, 161, 160, 159, 158, 157, 173, 133],
      crease: [130, 247, 30, 29, 27, 28, 56, 190, 243],
      upper:  [226, 113, 225, 224, 223, 222, 221, 189, 244],
      brow:   [35, 124, 46, 53, 52, 65, 55] },
    { outer: 263, inner: 362, wing: 446,
      lid:    [263, 466, 388, 387, 386, 385, 384, 398, 362],
      crease: [359, 467, 260, 259, 257, 258, 286, 414, 463],
      upper:  [446, 342, 445, 444, 443, 442, 441, 413, 464],
      brow:   [265, 353, 276, 283, 282, 295, 285] },
  ];
  // Cheek: center on the cheekbone, sized by the distance to the face edge
  const CHEEKS = [{ c: 50, edge: 234, eye: 33, mouth: 61 }, { c: 280, edge: 454, eye: 263, mouth: 291 }];

  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function polyPath(ctx, pts, dx = 0) {
    ctx.moveTo(pts[0].x + dx, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + dx, pts[i].y);
    ctx.closePath();
  }

  // Draw a soft-edged shape on its own layer. The shape is drawn small and scaled back up,
  // which feathers its edges in every browser (Safari has no canvas blur filter).
  const CAN_BLUR = (() => {
    try { const c = document.createElement("canvas").getContext("2d"); c.filter = "blur(2px)"; return c.filter === "blur(2px)"; }
    catch (e) { return false; }
  })();
  function softLayer(w, h, soft, draw) {
    if (CAN_BLUR) {
      // Real blur: draw the shape sharp, then copy it through a blur filter
      const sharp = document.createElement("canvas"); sharp.width = w; sharp.height = h;
      const sc = sharp.getContext("2d"); sc.fillStyle = "#000"; draw(sc, 0);
      const layer = document.createElement("canvas"); layer.width = w; layer.height = h;
      const c = layer.getContext("2d"); c.filter = `blur(${Math.max(1, soft).toFixed(1)}px)`; c.drawImage(sharp, 0, 0);
      return layer;
    }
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
      // Each eye gets its own size, so a turned head (one eye smaller) still blends right.
      // Two layers: a dense one on the lid (lash line → crease) and a soft haze up to below the brow.
      const lidLayer = document.createElement("canvas"); lidLayer.width = w; lidLayer.height = h;
      const hazeLayer = document.createElement("canvas"); hazeLayer.width = w; hazeLayer.height = h;
      for (const eye of EYES) {
        const eyeW = dist(P(eye.outer), P(eye.inner));
        if (eyeW < 4) continue; // eye too small or hidden
        const lid = eye.lid.map(P), crease = eye.crease.map(P), upper = eye.upper.map(P);
        // Top of the haze: a little past the upper ring, toward the brow (mesh points, so pose-aware)
        const brow = eye.brow.map(P);
        const top = upper.map((p, i) => {
          const b = brow[Math.round(i / (upper.length - 1) * (brow.length - 1))];
          return lerp(p, b, 0.25);
        });
        const wing = P(eye.wing);
        const dense = softLayer(w, h, Math.max(1.5, eyeW * 0.09), (c) => {
          c.beginPath(); polyPath(c, [...lid, ...[...crease].reverse()]); c.fill();
        });
        const haze = softLayer(w, h, Math.max(2, eyeW * 0.2), (c) => {
          c.beginPath(); polyPath(c, [wing, ...lid, ...[...top].reverse()]); c.fill();
        });
        lidLayer.getContext("2d").drawImage(dense, 0, 0);
        hazeLayer.getContext("2d").drawImage(haze, 0, 0);
      }
      tint(hazeLayer, colors.eyes); tint(lidLayer, colors.eyes);
      blend(ctx, hazeLayer, "multiply", 0.5 * amount);
      blend(ctx, hazeLayer, "color", 0.22 * amount);
      blend(ctx, lidLayer, "multiply", 0.35 * amount);
      blend(ctx, lidLayer, "color", 0.2 * amount);
    }

    if (colors.blush) {
      const layer = document.createElement("canvas"); layer.width = w; layer.height = h;
      const c = layer.getContext("2d");
      for (const ch of CHEEKS) {
        // Size each cheek by its own width: on a turned face the far cheek is narrower
        const cheekW = dist(P(ch.c), P(ch.edge));
        if (cheekW < 4) continue;
        const center = lerp(P(ch.c), P(ch.edge), 0.3);
        const rx = cheekW * 0.6, ry = dist(P(ch.eye), P(ch.mouth)) * 0.32;
        // Tilt the blush along the cheekbone (cheek point → face edge, slightly upward)
        const a = Math.atan2(P(ch.edge).y - P(ch.c).y, P(ch.edge).x - P(ch.c).x);
        c.save(); c.translate(center.x, center.y); c.rotate(a); c.scale(1, ry / rx);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, colors.blush + "cc"); g.addColorStop(0.5, colors.blush + "66"); g.addColorStop(1, colors.blush + "00");
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
        c.restore();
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
