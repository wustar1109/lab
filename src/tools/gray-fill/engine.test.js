import assert from 'node:assert/strict';
import test from 'node:test';

import { buildLuminance, compileExpr, computeLayerWeights, renderGrayFill } from './engine.js';
import { createInitialState, createSelLayer, PRESETS, TYPE_NAMES } from './types.js';

class TestImageData {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }
}

globalThis.ImageData = TestImageData;

test('compileExpr evaluates supported grayscale expressions', () => {
  const fn = compileExpr('clamp(v + edge * 0.5)');

  assert.ok(Math.abs(fn(0.4, 0.5, 0.5, 0, 0, 0, 1, 1, 0.4, 0) - 0.6) < 0.0001);
});

test('compileExpr rejects unsupported characters', () => {
  assert.throws(() => compileExpr('window.alert(1)'), /不允许/);
});

test('buildLuminance averages image pixels by cell', () => {
  const imageData = {
    data: new Uint8ClampedArray([
      0, 0, 0, 255,
      255, 255, 255, 255,
      255, 255, 255, 255,
      0, 0, 0, 255
    ])
  };

  const result = buildLuminance(imageData, 2, 2, 2);

  assert.equal(result.NX, 1);
  assert.equal(result.NY, 1);
  assert.ok(Math.abs(result.lum[0] - 0.5) < 0.001);
});

test('computeLayerWeights can select bright cells', () => {
  const lum = new Float32Array([0, 0.5, 1]);
  const edge = new Float32Array([0, 0, 0]);
  const corner = new Float32Array([0, 0, 0]);
  const layer = { ...createSelLayer('bright'), thresh: 0.5, soft: 0.2, feather: 0, curve: 'linear' };

  const weights = computeLayerWeights(layer, lum, edge, corner, 3, 1);

  assert.equal(weights[0], 0);
  assert.equal(weights[2], 1);
});

test('renderGrayFill renders an inverted cell grid', () => {
  const sourceImageData = {
    data: new Uint8ClampedArray([
      64, 64, 64, 255,
      64, 64, 64, 255,
      64, 64, 64, 255,
      64, 64, 64, 255
    ])
  };

  const out = renderGrayFill({
    sourceImageData,
    sourceWidth: 2,
    sourceHeight: 2,
    cell: 2,
    expr: '1-v'
  });

  assert.equal(out.NX, 1);
  assert.equal(out.NY, 1);
  assert.equal(out.width, 2);
  assert.equal(out.height, 2);
  assert.equal(out.result.data[0], 191);
  assert.equal(out.result.data[1], 191);
  assert.equal(out.result.data[2], 191);
  assert.equal(out.result.data[3], 255);
});

test('gray-fill defaults expose readable Chinese labels', () => {
  const state = createInitialState();

  assert.equal(state.expr, 'v');
  assert.equal(PRESETS[0].label, '原样 identity');
  assert.equal(TYPE_NAMES.edge, '边界/轮廓');
});
