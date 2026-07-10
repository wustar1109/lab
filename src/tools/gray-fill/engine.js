const FN_HEADER = `
  const {sin, cos, tan, exp, log, sqrt, abs, pow, floor, ceil, min, max, PI, E} = Math;
  const clamp = (t, lo = 0, hi = 1) => t < lo ? lo : (t > hi ? hi : t);
`;

const ALLOWED_IDENTIFIERS = new Set([
  'v',
  'x',
  'y',
  'r',
  'gx',
  'gy',
  'nx',
  'ny',
  'edge',
  'corner',
  'sin',
  'cos',
  'tan',
  'exp',
  'log',
  'sqrt',
  'abs',
  'pow',
  'floor',
  'ceil',
  'min',
  'max',
  'clamp',
  'PI',
  'E'
]);

function validateIdentifiers(expr) {
  const identifiers = expr.match(/[A-Za-z_$][\w$]*/g) || [];
  const blocked = identifiers.filter(name => !ALLOWED_IDENTIFIERS.has(name));
  if (blocked.length) {
    throw new Error(`表达式含有不允许的标识符: ${[...new Set(blocked)].join(', ')}`);
  }
}

export function compileExpr(expr) {
  if (!expr || typeof expr !== 'string') throw new Error('表达式为空');
  if (!/^[\w\s+\-*/%.,()<>=!?:&|]*$/.test(expr)) throw new Error('表达式含有不允许的字符');
  validateIdentifiers(expr);
  const fn = new Function(
    'v',
    'x',
    'y',
    'r',
    'gx',
    'gy',
    'nx',
    'ny',
    'edge',
    'corner',
    FN_HEADER + `return (${expr});`
  );
  fn(0.5, 0.5, 0.5, 0.5, 0, 0, 10, 10, 0, 0);
  return fn;
}

export function buildLuminance(imageData, width, height, cell) {
  const NX = Math.floor(width / cell);
  const NY = Math.floor(height / cell);
  const data = imageData.data;
  const lum = new Float32Array(NX * NY);
  for (let by = 0; by < NY; by++) {
    for (let bx = 0; bx < NX; bx++) {
      let s = 0;
      for (let py = 0; py < cell; py++) {
        let idx = ((by * cell + py) * width + bx * cell) * 4;
        for (let px = 0; px < cell; px++, idx += 4) {
          s += 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
        }
      }
      lum[by * NX + bx] = s / (cell * cell * 255);
    }
  }
  return { lum, NX, NY };
}

export function buildFeatures(lum, NX, NY) {
  const n = NX * NY;
  const get = (bx, by) => {
    bx = bx < 0 ? 0 : bx >= NX ? NX - 1 : bx;
    by = by < 0 ? 0 : by >= NY ? NY - 1 : by;
    return lum[by * NX + bx];
  };

  const dx = new Float32Array(n);
  const dy = new Float32Array(n);
  for (let by = 0; by < NY; by++) {
    for (let bx = 0; bx < NX; bx++) {
      const i = by * NX + bx;
      dx[i] =
        get(bx + 1, by - 1) +
        2 * get(bx + 1, by) +
        get(bx + 1, by + 1) -
        (get(bx - 1, by - 1) + 2 * get(bx - 1, by) + get(bx - 1, by + 1));
      dy[i] =
        get(bx - 1, by + 1) +
        2 * get(bx, by + 1) +
        get(bx + 1, by + 1) -
        (get(bx - 1, by - 1) + 2 * get(bx, by - 1) + get(bx + 1, by - 1));
    }
  }

  const edgeArr = new Float32Array(n);
  for (let i = 0; i < n; i++) edgeArr[i] = Math.hypot(dx[i], dy[i]);
  const sorted = Float32Array.from(edgeArr).sort();
  const scale = Math.max(sorted[Math.floor((n - 1) * 0.99)] || 0, 1e-6);
  for (let i = 0; i < n; i++) edgeArr[i] = Math.min(1, edgeArr[i] / scale);

  const box3 = src => {
    const out = new Float32Array(n);
    for (let by = 0; by < NY; by++) {
      for (let bx = 0; bx < NX; bx++) {
        let s = 0;
        for (let j = -1; j <= 1; j++) {
          for (let k = -1; k <= 1; k++) {
            const xx = Math.min(NX - 1, Math.max(0, bx + k));
            const yy = Math.min(NY - 1, Math.max(0, by + j));
            s += src[yy * NX + xx];
          }
        }
        out[by * NX + bx] = s / 9;
      }
    }
    return out;
  };

  const jxx = new Float32Array(n);
  const jyy = new Float32Array(n);
  const jxy = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    jxx[i] = dx[i] * dx[i];
    jyy[i] = dy[i] * dy[i];
    jxy[i] = dx[i] * dy[i];
  }
  const sxx = box3(jxx);
  const syy = box3(jyy);
  const sxy = box3(jxy);
  const cornerArr = new Float32Array(n);
  let cmax = 1e-9;
  for (let i = 0; i < n; i++) {
    const rsp = sxx[i] * syy[i] - sxy[i] * sxy[i] - 0.05 * (sxx[i] + syy[i]) ** 2;
    cornerArr[i] = rsp > 0 ? rsp : 0;
    if (cornerArr[i] > cmax) cmax = cornerArr[i];
  }
  for (let i = 0; i < n; i++) cornerArr[i] = Math.sqrt(cornerArr[i] / cmax);

  return { edgeArr, cornerArr };
}

function dilate3(w, NX, NY) {
  const out = new Float32Array(w.length);
  for (let by = 0; by < NY; by++) {
    for (let bx = 0; bx < NX; bx++) {
      let m = 0;
      for (let j = -1; j <= 1; j++) {
        for (let k = -1; k <= 1; k++) {
          const yy = Math.min(NY - 1, Math.max(0, by + j));
          const xx = Math.min(NX - 1, Math.max(0, bx + k));
          const t = w[yy * NX + xx];
          if (t > m) m = t;
        }
      }
      out[by * NX + bx] = m;
    }
  }
  return out;
}

function blur3(w, NX, NY) {
  const out = new Float32Array(w.length);
  for (let by = 0; by < NY; by++) {
    for (let bx = 0; bx < NX; bx++) {
      let s = 0;
      for (let j = -1; j <= 1; j++) {
        for (let k = -1; k <= 1; k++) {
          const yy = Math.min(NY - 1, Math.max(0, by + j));
          const xx = Math.min(NX - 1, Math.max(0, bx + k));
          s += w[yy * NX + xx];
        }
      }
      out[by * NX + bx] = s / 9;
    }
  }
  return out;
}

function erode3(w, NX, NY) {
  const out = new Float32Array(w.length);
  for (let by = 0; by < NY; by++) {
    for (let bx = 0; bx < NX; bx++) {
      let m = 1;
      for (let j = -1; j <= 1; j++) {
        for (let k = -1; k <= 1; k++) {
          const yy = Math.min(NY - 1, Math.max(0, by + j));
          const xx = Math.min(NX - 1, Math.max(0, bx + k));
          const t = w[yy * NX + xx];
          if (t < m) m = t;
        }
      }
      out[by * NX + bx] = m;
    }
  }
  return out;
}

function smoothPass(w, NX, NY) {
  const b = blur3(w, NX, NY);
  const out = new Float32Array(b.length);
  for (let i = 0; i < b.length; i++) {
    out[i] = Math.min(1, Math.max(0, (b[i] - 0.5) * 3 + 0.5));
  }
  return out;
}

function applyIter(w, op, amount, NX, NY) {
  const full = Math.floor(amount);
  const frac = amount - full;
  for (let d = 0; d < full; d++) w = op(w, NX, NY);
  if (frac > 1e-6) {
    const w2 = op(w, NX, NY);
    const out = new Float32Array(w.length);
    for (let i = 0; i < w.length; i++) out[i] = w[i] * (1 - frac) + w2[i] * frac;
    w = out;
  }
  return w;
}

const CURVES = {
  linear: w => w,
  smooth: w => w * w * (3 - 2 * w),
  easein: w => w * w,
  easeout: w => 1 - (1 - w) * (1 - w)
};

export function computeLayerWeights(L, lum, edgeArr, cornerArr, NX, NY) {
  const n = NX * NY;
  const F = new Float32Array(n);
  if (L.type === 'edge') F.set(edgeArr);
  else if (L.type === 'corner') F.set(cornerArr);
  else if (L.type === 'flat') {
    for (let i = 0; i < n; i++) F[i] = 1 - edgeArr[i];
  } else if (L.type === 'bright') F.set(lum);
  else if (L.type === 'dark') {
    for (let i = 0; i < n; i++) F[i] = 1 - lum[i];
  } else {
    let m = 1e-9;
    for (let i = 0; i < n; i++) {
      F[i] = edgeArr[i] * (1 - Math.abs(2 * lum[i] - 1));
      if (F[i] > m) m = F[i];
    }
    for (let i = 0; i < n; i++) F[i] /= m;
  }

  const soft = Math.max(L.soft, 1e-6);
  let w = new Float32Array(n);
  for (let i = 0; i < n; i++) w[i] = Math.min(1, Math.max(0, (F[i] - L.thresh) / soft + 0.5));
  if (L.invert) for (let i = 0; i < n; i++) w[i] = 1 - w[i];

  w = applyIter(w, smoothPass, L.smooth || 0, NX, NY);
  const shift = L.expand || 0;
  w = applyIter(w, shift >= 0 ? dilate3 : erode3, Math.abs(shift), NX, NY);
  w = applyIter(w, blur3, L.feather || 0, NX, NY);

  const gain = 1 + (L.contrast || 0) * 9;
  if (gain > 1) {
    for (let i = 0; i < n; i++) w[i] = Math.min(1, Math.max(0, (w[i] - 0.5) * gain + 0.5));
  }

  const curve = CURVES[L.curve] || CURVES.linear;
  const blend = L.blend === undefined ? 1 : L.blend;
  for (let i = 0; i < n; i++) w[i] = curve(w[i]) * blend;
  return w;
}

/**
 * Render gray-fill result into ImageData buffers.
 * Returns { result, originalOverlay, width, height, NX, NY }
 */
export function renderGrayFill({
  sourceImageData,
  sourceWidth,
  sourceHeight,
  cell,
  expr,
  regions = [],
  selLayers = [],
  showGrid = false
}) {
  const gfn = compileExpr(expr);
  const regionFns = regions.map(rg => ({ ...rg, fn: compileExpr(rg.expr) }));
  const layerFns = selLayers.map(L => ({
    ...L,
    fn: L.applyGray === false ? null : compileExpr(L.expr)
  }));

  const { lum, NX, NY } = buildLuminance(sourceImageData, sourceWidth, sourceHeight, cell);
  const { edgeArr, cornerArr } = buildFeatures(lum, NX, NY);
  const weights = layerFns.map(L => computeLayerWeights(L, lum, edgeArr, cornerArr, NX, NY));

  const width = NX * cell;
  const height = NY * cell;
  const result = new ImageData(width, height);
  const px = result.data;
  const diag = Math.SQRT1_2;

  for (let by = 0; by < NY; by++) {
    for (let bx = 0; bx < NX; bx++) {
      const i = by * NX + bx;
      const v = lum[i];
      const ed = edgeArr[i];
      const co = cornerArr[i];
      const x = (bx + 0.5) / NX;
      const y = (by + 0.5) / NY;
      const r = Math.hypot(x - 0.5, y - 0.5) / diag;
      let g = gfn(v, x, y, r, bx, by, NX, NY, ed, co);

      for (let li = 0; li < layerFns.length; li++) {
        const L = layerFns[li];
        const w = weights[li][i];
        if (L.maskView) {
          g = w;
          continue;
        }
        if (L.applyGray === false) continue;
        if (w > 0) g = g * (1 - w) + L.fn(v, x, y, r, bx, by, NX, NY, ed, co) * w;
      }

      for (const rg of regionFns) {
        const d = Math.hypot(x - rg.cx, y - rg.cy);
        const f = Math.max(rg.feather, 1e-9);
        const w =
          rg.feather > 0 ? Math.min(1, Math.max(0, (rg.rad - d) / f + 0.5)) : d <= rg.rad ? 1 : 0;
        if (w > 0) g = g * (1 - w) + rg.fn(v, x, y, r, bx, by, NX, NY, ed, co) * w;
      }

      const gray = Math.round(Math.min(1, Math.max(0, g)) * 255);
      for (let py = 0; py < cell; py++) {
        let idx = ((by * cell + py) * width + bx * cell) * 4;
        for (let pxx = 0; pxx < cell; pxx++, idx += 4) {
          px[idx] = px[idx + 1] = px[idx + 2] = gray;
          px[idx + 3] = 255;
        }
      }
    }
  }

  // Selection preview overlay (red highlight on original side)
  let overlay = null;
  const prevLayers = layerFns
    .map((L, i) => ({ L, w: weights[i] }))
    .filter(({ L }) => L.preview);
  if (prevLayers.length) {
    overlay = new ImageData(NX, NY);
    for (let i = 0; i < NX * NY; i++) {
      let m = 0;
      for (const { w } of prevLayers) if (w[i] > m) m = w[i];
      if (m > 0.04) {
        overlay.data[i * 4] = 255;
        overlay.data[i * 4 + 1] = 64;
        overlay.data[i * 4 + 2] = 64;
        overlay.data[i * 4 + 3] = Math.round(m * 140);
      }
    }
  }

  return { result, overlay, width, height, NX, NY, cell, showGrid, regions: regionFns };
}
