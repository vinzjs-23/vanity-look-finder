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

  // One tracker, switched between still photos and live video
  let mode = "IMAGE";
  async function setMode(m) {
    const lm = await load();
    if (mode !== m) { await lm.setOptions({ runningMode: m }); mode = m; }
    return lm;
  }

  async function detect(source) {
    const lm = await setMode("IMAGE");
    const res = lm.detect(source);
    return res && res.faceLandmarks && res.faceLandmarks[0] ? res.faceLandmarks[0] : null;
  }

  // ---------- Live video ----------
  let videoLm = null, lastTs = 0;
  async function startVideo() { videoLm = await setMode("VIDEO"); }
  function detectVideo(video) {
    if (!videoLm || mode !== "VIDEO") return null;
    lastTs = Math.max(lastTs + 1, performance.now());
    const res = videoLm.detectForVideo(video, lastTs);
    return res && res.faceLandmarks && res.faceLandmarks[0] ? res.faceLandmarks[0] : null;
  }
  // Steadies the face points between frames: holds still when the face is still (no jitter),
  // follows quickly when it moves (no lag)
  function smoother() {
    let prev = null;
    return lm => {
      if (!lm) { prev = null; return null; }
      if (!prev || prev.length !== lm.length) { prev = lm.map(p => ({ x: p.x, y: p.y, z: p.z })); return prev; }
      const faceW = Math.hypot(lm[234].x - lm[454].x, lm[234].y - lm[454].y) || 0.1;
      const move = Math.hypot(lm[1].x - prev[1].x, lm[1].y - prev[1].y) / faceW;
      const a = Math.min(1, 0.28 + move * 14);
      prev = lm.map((p, i) => ({ x: prev[i].x + (p.x - prev[i].x) * a, y: prev[i].y + (p.y - prev[i].y) * a, z: p.z }));
      return prev;
    };
  }

  // ---------- Face mesh points ----------
  const LIPS_OUT = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
  const LIPS_IN = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
  // Rings around each eye, outer corner → inner corner. They sit on the 3D face,
  // so the shapes follow head tilt and turn.
  const EYES = [
    { outer: 33, inner: 133,
      lid:      [33, 246, 161, 160, 159, 158, 157, 173, 133],   // upper lash line
      crease:   [130, 247, 30, 29, 27, 28, 56, 190, 243],
      upper:    [226, 113, 225, 224, 223, 222, 221, 189, 244],  // just below the brow bone
      brow:     [35, 124, 46, 53, 52, 65, 55],
      lowLid:   [33, 7, 163, 144, 145, 153, 154, 155, 133],     // lower lash line
      lowRing:  [130, 25, 110, 24, 23, 22, 26, 112, 243] },
    { outer: 263, inner: 362,
      lid:      [263, 466, 388, 387, 386, 385, 384, 398, 362],
      crease:   [359, 467, 260, 259, 257, 258, 286, 414, 463],
      upper:    [446, 342, 445, 444, 443, 442, 441, 413, 464],
      brow:     [265, 353, 276, 283, 282, 295, 285],
      lowLid:   [263, 249, 390, 373, 374, 380, 381, 382, 362],
      lowRing:  [359, 255, 339, 254, 253, 252, 256, 341, 463] },
  ];
  const CHEEKS = [{ c: 50, edge: 234, eye: 33, mouth: 61 }, { c: 280, edge: 454, eye: 263, mouth: 291 }];
  // Outline of the face, and the features the skin filter must leave sharp
  const FACE_OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152,
    148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  const BROWS = [[70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]];
  const NOSTRILS = [[98, 97, 2, 326, 327, 294, 278, 344, 440, 275, 4, 45, 220, 115, 48, 64]];

  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const newCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  function polyPath(ctx, pts) {
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  // ---------- Blur that works the same in every browser ----------
  // Safari (and every iPhone browser) ignores the canvas blur filter, so we blur in JavaScript:
  // draw the shape on a smaller canvas, run a 3-pass box blur (close to a Gaussian) on its
  // alpha, then scale it back up smoothly. Only the area around the shape is processed.
  function boxBlurAlpha(a, w, h, r, x0, y0, x1, y1) {
    if (r < 1) return;
    const tmp = new Float32Array(a.length);
    for (let pass = 0; pass < 3; pass++) {
      // horizontal
      for (let y = y0; y < y1; y++) {
        let acc = 0, row = y * w;
        for (let x = x0 - r; x <= x0 + r; x++) acc += a[row + Math.min(Math.max(x, 0), w - 1)];
        for (let x = x0; x < x1; x++) {
          tmp[row + x] = acc / (2 * r + 1);
          acc += a[row + Math.min(x + r + 1, w - 1)] - a[row + Math.max(x - r, 0)];
        }
      }
      // vertical
      for (let x = x0; x < x1; x++) {
        let acc = 0;
        for (let y = y0 - r; y <= y0 + r; y++) acc += tmp[Math.min(Math.max(y, 0), h - 1) * w + x];
        for (let y = y0; y < y1; y++) {
          a[y * w + x] = acc / (2 * r + 1);
          acc += tmp[Math.min(y + r + 1, h - 1) * w + x] - tmp[Math.max(y - r, 0) * w + x];
        }
      }
    }
  }

  // Draw a shape (via draw(ctx)) and return it as a soft-edged black layer of size w×h.
  // soft = blur radius in pixels of the full-size image.
  function softLayer(w, h, soft, draw) {
    const f = Math.max(1, soft / 5);                 // shrink so the blur stays cheap
    const sw = Math.max(1, Math.ceil(w / f)), sh = Math.max(1, Math.ceil(h / f));
    const small = newCanvas(sw, sh), sc = small.getContext("2d");
    sc.setTransform(sw / w, 0, 0, sh / h, 0, 0); sc.fillStyle = "#000"; sc.strokeStyle = "#000";
    draw(sc);
    const r = Math.max(1, Math.round(soft / f / 1.7));
    const data = sc.getImageData(0, 0, sw, sh), px = data.data;
    const a = new Float32Array(sw * sh);
    let minX = sw, minY = sh, maxX = -1, maxY = -1;
    for (let i = 0, j = 3; i < a.length; i++, j += 4) {
      const v = px[j]; a[i] = v;
      if (v) { const x = i % sw, y = (i / sw) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
    const layer = newCanvas(w, h);
    if (maxX < 0) return layer;
    const pad = r * 4;
    const x0 = Math.max(0, minX - pad), y0 = Math.max(0, minY - pad), x1 = Math.min(sw, maxX + pad + 1), y1 = Math.min(sh, maxY + pad + 1);
    boxBlurAlpha(a, sw, sh, r, x0, y0, x1, y1);
    for (let i = 0, j = 3; i < a.length; i++, j += 4) { px[j - 3] = px[j - 2] = px[j - 1] = 0; px[j] = a[i]; }
    sc.setTransform(1, 0, 0, 1, 0, 0); sc.putImageData(data, 0, 0);
    const c = layer.getContext("2d"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.drawImage(small, 0, 0, w, h);
    return layer;
  }

  // Same soft shape, but only the small area around it is drawn and blurred (fast enough for live video).
  // pts: points the shape covers; returns { c, x, y, w, h }: a small canvas and where it goes at full size.
  function softPatch(soft, pts, draw) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of pts) { if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x; if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; }
    const pad = soft * 2.2 + 2;
    const x = Math.floor(minX - pad), y = Math.floor(minY - pad);
    const W = Math.max(1, Math.ceil(maxX + pad) - x), H = Math.max(1, Math.ceil(maxY + pad) - y);
    const f = Math.max(1, soft / 5);
    const sw = Math.max(1, Math.ceil(W / f)), sh = Math.max(1, Math.ceil(H / f));
    const small = newCanvas(sw, sh), sc = small.getContext("2d", { willReadFrequently: true });
    sc.setTransform(sw / W, 0, 0, sh / H, -x * sw / W, -y * sh / H); sc.fillStyle = "#000";
    draw(sc);
    const r = Math.max(1, Math.round(soft / f / 1.7));
    const data = sc.getImageData(0, 0, sw, sh), px = data.data;
    const a = new Float32Array(sw * sh);
    for (let i = 0, j = 3; i < a.length; i++, j += 4) a[i] = px[j];
    boxBlurAlpha(a, sw, sh, r, 0, 0, sw, sh);
    for (let i = 0, j = 3; i < a.length; i++, j += 4) { px[j - 3] = px[j - 2] = px[j - 1] = 0; px[j] = a[i]; }
    sc.setTransform(1, 0, 0, 1, 0, 0); sc.putImageData(data, 0, 0);
    return { c: small, x, y, w: W, h: H };
  }
  function putPatch(ctx, p, alpha = 1, op = "source-over", ox = 0, oy = 0) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(p.c, p.x - ox, p.y - oy, p.w, p.h); ctx.restore();
  }
  const boxAround = (c, r) => [{ x: c.x - r, y: c.y - r }, { x: c.x + r, y: c.y + r }];

  // Colored copy of a mask
  function colored(mask, color) {
    const out = newCanvas(mask.width, mask.height), c = out.getContext("2d");
    c.drawImage(mask, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = color; c.fillRect(0, 0, out.width, out.height);
    return out;
  }
  function blend(ctx, layer, mode, alpha) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(layer, 0, 0); ctx.restore();
  }

  // ---------- Masks (built once per photo, then only re-colored) ----------
  function eyeMask(w, h, P) {
    const mask = newCanvas(w, h), mctx = mask.getContext("2d");
    for (const eye of EYES) {
      const eyeW = dist(P(eye.outer), P(eye.inner));
      if (eyeW < 4) continue; // eye too small or hidden
      const lid = eye.lid.map(P), crease = eye.crease.map(P), upper = eye.upper.map(P), brow = eye.brow.map(P);
      const lowLid = eye.lowLid.map(P), lowRing = eye.lowRing.map(P);
      const outer = P(eye.outer), inner = P(eye.inner);
      const ax = { x: (outer.x - inner.x) / eyeW, y: (outer.y - inner.y) / eyeW }; // eye axis, pointing outward
      // "Up" for this eye, from the lash line toward the brow bone (works for tilted heads and both eyes)
      const lidMid = lid[4], upMid = upper[4];
      const ul = dist(lidMid, upMid) || 1, up = { x: (upMid.x - lidMid.x) / ul, y: (upMid.y - lidMid.y) / ul };
      const top = upper.map((p, i) => lerp(p, brow[Math.round(i / (upper.length - 1) * (brow.length - 1))], 0.2));
      const zc = lerp(lidMid, upMid, 0.35);

      // Work on a small canvas around this eye only
      const R = eyeW * 2.4, ex = Math.floor(zc.x - R), ey = Math.floor(zc.y - R), es = Math.ceil(R * 2);
      const E = newCanvas(es, es), ec = E.getContext("2d");
      const poly = pts => c => { c.beginPath(); polyPath(c, pts); c.fill(); };
      const put = (p, a) => putPatch(ec, p, a, "source-over", ex, ey);

      // 1. Wash: lash line up toward the brow, very soft, so it melts into the skin
      const wash = [...lid, ...[...top].reverse()];
      put(softPatch(eyeW * 0.3, wash, poly(wash)), 0.55);
      // 2. Lid color: lash line to crease
      const lidA = [...lid, ...[...crease].reverse()];
      put(softPatch(eyeW * 0.14, lidA, poly(lidA)), 0.6);
      // 3. Outer "V": depth at the outer corner, swept up and out along the eye's own axis
      const vC = lerp(lerp(outer, crease[1], 0.55), { x: outer.x + ax.x * eyeW * 0.12, y: outer.y + ax.y * eyeW * 0.12 }, 0.5);
      put(softPatch(eyeW * 0.18, boxAround(vC, eyeW * 0.32), c => {
        c.save(); c.translate(vC.x, vC.y); c.rotate(Math.atan2(ax.y + up.y * 0.4, ax.x + up.x * 0.4));
        c.beginPath(); c.ellipse(0, 0, eyeW * 0.32, eyeW * 0.2, 0, 0, Math.PI * 2); c.fill(); c.restore();
      }), 0.65);
      // 4. Lash-line depth: a thin band hugging the upper lashes
      const lashTop = lid.map((p, i) => lerp(p, crease[i], 0.35));
      const lash = [...lid, ...[...lashTop].reverse()];
      put(softPatch(eyeW * 0.06, lash, poly(lash)), 0.35);
      // 5. Lower lash smudge, outer two-thirds only
      const n = Math.ceil(lowLid.length * 0.66);
      const lowIn = lowLid.slice(0, n), lowOut = lowIn.map((p, i) => lerp(p, lowRing[i], 0.7));
      const low = [...lowIn, ...[...lowOut].reverse()];
      put(softPatch(eyeW * 0.07, low, poly(low)), 0.32);

      // Lighter toward the inner corner, deepest at the outer corner (only inside a soft zone around the eye)
      const zone = softPatch(eyeW * 0.4, boxAround(zc, eyeW * 1.15), c => {
        c.save(); c.translate(zc.x, zc.y); c.rotate(Math.atan2(ax.y, ax.x));
        c.beginPath(); c.ellipse(0, 0, eyeW * 1.15, eyeW * 1.0, 0, 0, Math.PI * 2); c.fill(); c.restore();
      });
      const span = eyeW * 1.6;
      const gx0 = inner.x - ax.x * eyeW * 0.3 - ex, gy0 = inner.y - ax.y * eyeW * 0.3 - ey;
      const region = newCanvas(es, es), rc = region.getContext("2d");
      rc.fillStyle = "#000"; rc.fillRect(0, 0, es, es);
      putPatch(rc, zone, 1, "destination-out", ex, ey);
      const grad = newCanvas(es, es), gc = grad.getContext("2d");
      const g = gc.createLinearGradient(gx0, gy0, gx0 + ax.x * span, gy0 + ax.y * span);
      g.addColorStop(0, "rgba(0,0,0,0.45)"); g.addColorStop(0.55, "rgba(0,0,0,0.9)"); g.addColorStop(1, "rgba(0,0,0,1)");
      gc.fillStyle = g; gc.fillRect(0, 0, es, es);
      putPatch(gc, zone, 1, "destination-in", ex, ey);
      rc.drawImage(grad, 0, 0);
      ec.globalCompositeOperation = "destination-in"; ec.drawImage(region, 0, 0); ec.globalCompositeOperation = "source-over";
      mctx.drawImage(E, ex, ey);
    }
    // Keep the eyes themselves clear: cut out the eye opening with a soft edge
    for (const eye of EYES) {
      const eyeW = dist(P(eye.outer), P(eye.inner)); if (eyeW < 4) continue;
      const open = [...eye.lid.map(P), ...[...eye.lowLid.map(P)].reverse()];
      putPatch(mctx, softPatch(eyeW * 0.035, open, c => { c.beginPath(); polyPath(c, open); c.fill(); }), 1, "destination-out");
    }
    return mask;
  }

  function blushMask(w, h, P) {
    const mask = newCanvas(w, h), c = mask.getContext("2d");
    for (const ch of CHEEKS) {
      const cheekW = dist(P(ch.c), P(ch.edge));
      if (cheekW < 4) continue;
      const center = lerp(P(ch.c), P(ch.edge), 0.3);
      const rx = cheekW * 0.6, ry = dist(P(ch.eye), P(ch.mouth)) * 0.32;
      const a = Math.atan2(P(ch.edge).y - P(ch.c).y, P(ch.edge).x - P(ch.c).x);
      c.save(); c.translate(center.x, center.y); c.rotate(a); c.scale(1, ry / rx);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, "rgba(0,0,0,0.8)"); g.addColorStop(0.5, "rgba(0,0,0,0.4)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    return mask;
  }

  function lipMask(w, h, P, faceW) {
    const outer = LIPS_OUT.map(P), inner = LIPS_IN.map(P);
    const mask = newCanvas(w, h);
    putPatch(mask.getContext("2d"), softPatch(Math.max(1.5, faceW * 0.008), outer, c => { c.beginPath(); polyPath(c, outer); polyPath(c, inner); c.fill("evenodd"); }));
    return mask;
  }

  // ---------- Skin filter ----------
  // Edge-preserving smoothing: each skin pixel moves toward a blurred copy, but only where the two
  // are similar (pores, fine texture, uneven tone). Strong edges (eyes, brows, lips, nostrils, hairline)
  // keep their detail, and those features are also masked out. Plus a gentle brightening.
  let skinCache = null; // { landmarks, w, h, mask, orig, blur, box, out: { strength, canvas } }
  function skinData(img, landmarks, w, h) {
    if (skinCache && skinCache.landmarks === landmarks && skinCache.w === w && skinCache.h === h) return skinCache;
    const P = i => ({ x: landmarks[i].x * w, y: landmarks[i].y * h });
    const faceW = dist(P(234), P(454));
    const oval = FACE_OVAL.map(P);
    // Mask: face oval, minus eyes (lashes included), brows, lips and nostrils
    const mask = softLayer(w, h, faceW * 0.025, c => {
      c.beginPath(); polyPath(c, oval); c.fill();
      c.globalCompositeOperation = "destination-out";
      for (const eye of EYES) { c.beginPath(); polyPath(c, [...eye.crease.map(P), ...[...eye.lowRing.map(P)].reverse()]); c.fill(); }
      for (const b of BROWS) { c.beginPath(); polyPath(c, b.map(P)); c.fill(); }
      c.beginPath(); polyPath(c, LIPS_OUT.map(P)); c.fill();
      for (const n of NOSTRILS) { c.beginPath(); polyPath(c, n.map(P)); c.fill(); }
      c.globalCompositeOperation = "source-over";
    });
    // Only process the box around the face
    const xs = oval.map(p => p.x), ys = oval.map(p => p.y);
    const box = { x: Math.max(0, Math.floor(Math.min(...xs))), y: Math.max(0, Math.floor(Math.min(...ys))) };
    box.w = Math.min(w, Math.ceil(Math.max(...xs))) - box.x; box.h = Math.min(h, Math.ceil(Math.max(...ys))) - box.y;
    if (box.w < 4 || box.h < 4) return (skinCache = { landmarks, w, h, box: null });
    const base = newCanvas(w, h); base.getContext("2d").drawImage(img, 0, 0, w, h);
    // Blurred copy by scaling down in steps and back up (cheap, and works in every browser)
    const r = Math.max(2, faceW * 0.018);
    let cur = base, cw = w, ch = h;
    const steps = [];
    while (cw / 2 >= w / r) { cw = Math.max(1, Math.round(cw / 2)); ch = Math.max(1, Math.round(ch / 2)); const s = newCanvas(cw, ch), sc = s.getContext("2d"); sc.imageSmoothingQuality = "high"; sc.drawImage(cur, 0, 0, cw, ch); steps.push(s); cur = s; }
    for (let i = steps.length - 2; i >= -1; i--) {
      const target = i >= 0 ? steps[i] : newCanvas(w, h);
      const tc = target.getContext("2d"); tc.imageSmoothingQuality = "high"; tc.clearRect(0, 0, target.width, target.height); tc.drawImage(cur, 0, 0, target.width, target.height);
      cur = target;
    }
    const get = cv => cv.getContext("2d").getImageData(box.x, box.y, box.w, box.h);
    skinCache = { landmarks, w, h, box, mask: get(mask).data, orig: get(base), blur: get(cur).data, out: null };
    return skinCache;
  }

  // Returns a canvas with the skin filter applied (or the plain image when strength is 0)
  function enhancedBase(img, landmarks, w, h, strength) {
    const s = skinData(img, landmarks, w, h);
    if (!s.box) return img;
    if (s.out && s.out.strength === strength) return s.out.canvas;
    const canvas = newCanvas(w, h), ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const o = s.orig.data, b = s.blur, m = s.mask;
    const out = new ImageData(new Uint8ClampedArray(o), s.box.w, s.box.h), d = out.data;
    const sigma2 = 2 * 22 * 22;
    for (let j = 0; j < d.length; j += 4) {
      const k = (m[j + 3] / 255) * strength;
      if (k < 0.01) continue;
      const dr = b[j] - o[j], dg = b[j + 1] - o[j + 1], db = b[j + 2] - o[j + 2];
      const diff = (Math.abs(dr) + Math.abs(dg) + Math.abs(db)) / 3;
      const wgt = k * 0.9 * Math.exp(-(diff * diff) / sigma2);
      let r = o[j] + dr * wgt, g = o[j + 1] + dg * wgt, bl = o[j + 2] + db * wgt;
      const lift = 0.07 * k; // gentle brightening
      d[j] = r + (255 - r) * lift; d[j + 1] = g + (255 - g) * lift; d[j + 2] = bl + (255 - bl) * lift * 0.9;
    }
    ctx.putImageData(out, s.box.x, s.box.y);
    s.out = { strength, canvas };
    return canvas;
  }

  let cache = null; // { landmarks, w, h, eyes, blush, lips }
  function masks(landmarks, w, h) {
    if (cache && cache.landmarks === landmarks && cache.w === w && cache.h === h) return cache;
    const P = i => ({ x: landmarks[i].x * w, y: landmarks[i].y * h });
    const faceW = dist(P(234), P(454));
    cache = { landmarks, w, h, eyes: eyeMask(w, h, P), blush: blushMask(w, h, P), lips: lipMask(w, h, P, faceW) };
    return cache;
  }

  // colors: { lips, blush, eyes } as hex (or null to skip)
  // amount: 0..1 for all areas, or { eyes, blush, lips } with a strength per area
  // skin: skin filter strength 0..1
  function render(canvas, img, landmarks, colors, amount, skin = 0) {
    const w = canvas.width, h = canvas.height, ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(landmarks && skin > 0 ? enhancedBase(img, landmarks, w, h, Math.round(skin * 100) / 100) : img, 0, 0, w, h);
    if (!landmarks) return;
    const A = typeof amount === "number" ? { eyes: amount, blush: amount, lips: amount } : (amount || {});
    const on = part => colors[part] && A[part] > 0;
    if (!on("eyes") && !on("blush") && !on("lips")) return;
    const m = masks(landmarks, w, h);

    if (on("eyes")) {
      const layer = colored(m.eyes, colors.eyes), a = A.eyes;
      blend(ctx, layer, "multiply", 0.85 * a);  // depth
      blend(ctx, layer, "color", 0.25 * a);     // hue
      blend(ctx, layer, "soft-light", 0.3 * a); // lets light shades show on deeper skin
    }
    if (on("blush")) {
      const layer = colored(m.blush, colors.blush), a = A.blush;
      blend(ctx, layer, "soft-light", 0.75 * a);
      blend(ctx, layer, "multiply", 0.18 * a);
    }
    if (on("lips")) {
      const layer = colored(m.lips, colors.lips), a = A.lips;
      blend(ctx, layer, "color", 0.8 * a);
      blend(ctx, layer, "multiply", 0.45 * a);
      blend(ctx, layer, "source-over", 0.12 * a);
    }
  }

  return { load, detect, render, startVideo, detectVideo, smoother };
})();
