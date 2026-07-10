export const PRESETS = [
  { value: 'v', label: '原样 identity' },
  { value: '1-v', label: '反相 invert' },
  { value: 'pow(v, 0.45)', label: '伽马提亮 gamma 0.45' },
  { value: 'pow(v, 2.2)', label: '伽马压暗 gamma 2.2' },
  { value: 'clamp((v-0.5)*2.5+0.5)', label: '高对比 contrast' },
  { value: 'floor(v*5)/4', label: '色阶量化 posterize 5' },
  { value: 'v>0.5?1:0', label: '二值阈值 threshold' },
  { value: '0.5+0.5*sin(2*PI*v*3)', label: '正弦曝光 sine' },
  { value: 'clamp(v+0.25*sin(2*PI*x*6))', label: '横向波纹 wave-x' },
  { value: 'clamp(v+0.25*sin(2*PI*y*6))', label: '纵向波纹 wave-y' },
  { value: 'clamp(v+0.3*sin(2*PI*r*8))', label: '径向涟漪 ripple' },
  { value: 'clamp(v*(1-1.2*r*r))', label: '暗角 vignette' },
  { value: 'clamp(v*0.5+x*0.5)', label: '水平渐变混合 grad-x' },
  {
    value: 'clamp(v+0.5*(((gx+gy)%2)*2-1)*0.5*(1-abs(2*v-1)))',
    label: '棋盘抖动 checker'
  },
  { value: 'edge', label: '〔特征〕仅显示边界蒙版' },
  { value: 'corner', label: '〔特征〕仅显示相交/角点蒙版' },
  { value: 'clamp(v + edge*0.8)', label: '〔特征〕边界提亮' },
  { value: 'clamp(v - edge*0.8)', label: '〔特征〕边界压黑（勾线）' },
  { value: 'edge>0.3 ? 1-v : v', label: '〔特征〕边界处反相' },
  { value: 'edge>0.3 ? v : floor(v*4)/3', label: '〔特征〕平坦区量化、边界保留' },
  {
    value: 'clamp(v*(1-edge) + (0.5+0.5*sin(2*PI*v*4))*edge)',
    label: '〔特征〕边界处正弦调制'
  },
  { value: 'clamp(v + corner*1.2)', label: '〔特征〕相交处高亮' },
  { value: 'corner>0.25 ? 1 : v*0.6', label: '〔特征〕只留相交点、其余压暗' },
  { value: 'custom', label: '— 自定义（编辑下方表达式）—' }
];

export const SEL_TYPES = [
  { value: 'edge', label: '边界 / 轮廓' },
  { value: 'junction', label: '明暗交界处' },
  { value: 'corner', label: '相交 / 交叉点' },
  { value: 'flat', label: '平坦区域' },
  { value: 'bright', label: '亮部' },
  { value: 'dark', label: '暗部' }
];

export const SEL_PRESETS = [
  { value: '1-v', label: '反相' },
  { value: 'clamp(v+0.35)', label: '提亮' },
  { value: 'clamp(v-0.35)', label: '压暗' },
  { value: 'clamp(v-0.8)', label: '强压黑（勾线）' },
  { value: '1', label: '填白' },
  { value: '0', label: '填黑' },
  { value: 'floor(v*4)/3', label: '量化' },
  { value: '0.5+0.5*sin(2*PI*v*4)', label: '正弦调制' },
  { value: 'custom', label: '自定义表达式' }
];

export const CURVE_OPTIONS = [
  { value: 'smooth', label: '平滑（自然渐变）' },
  { value: 'linear', label: '线性' },
  { value: 'easein', label: '缓入（边缘过渡长）' },
  { value: 'easeout', label: '缓出（核心过渡长）' }
];

export const TYPE_NAMES = {
  edge: '边界/轮廓',
  junction: '明暗交界',
  corner: '相交/交叉点',
  flat: '平坦区域',
  bright: '亮部',
  dark: '暗部'
};

let _id = 0;
const uid = () => `gf-${Date.now().toString(36)}-${(++_id).toString(36)}`;

export function createSelLayer(type = 'edge') {
  return {
    id: uid(),
    type,
    thresh: 0.25,
    soft: 0.15,
    smooth: 0,
    expand: 0,
    feather: 2,
    contrast: 0,
    blend: 1,
    curve: 'smooth',
    invert: false,
    preview: true,
    maskView: false,
    applyGray: true,
    expr: '1-v'
  };
}

export function createRegion(cx, cy, rad) {
  return {
    id: uid(),
    cx,
    cy,
    rad,
    expr: '1-v',
    feather: 0.05
  };
}

export function createInitialState() {
  return {
    cell: 10,
    expr: 'v',
    preset: 'v',
    showGrid: false,
    live: true,
    drawMode: false,
    regions: [],
    selLayers: [],
    selType: 'edge',
    umPerPx: 50,
    targetUm: '',
    error: ''
  };
}
