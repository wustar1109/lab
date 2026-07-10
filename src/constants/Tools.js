import { Palette, Shapes, ImageIcon, Grid3x3 } from 'lucide-react';

export const TOOLS = [
  {
    id: 'background-studio',
    label: '背景工作室',
    icon: Palette,
    path: '/tools/background-studio',
    description:
      '浏览并自定义动画背景效果，可导出为视频、图片或代码，也可通过链接分享作品。'
  },
  {
    id: 'shape-magic',
    label: '形状魔法',
    icon: Shapes,
    path: '/tools/shape-magic',
    description:
      '创建带内圆角的融合形状，支持渐变、阴影、描边与预设，可导出 SVG、PNG、JPG、React 或 CSS clip-path。'
  },
  {
    id: 'texture-lab',
    label: '纹理实验室',
    icon: ImageIcon,
    path: '/tools/texture-lab',
    description:
      '为图片添加噪点、抖动、半色调、ASCII 等效果并导出；支持保存预设以便分享或复用。'
  },
  {
    id: 'gray-fill',
    label: '灰度填充',
    icon: Grid3x3,
    path: '/tools/gray-fill',
    description:
      '将图片划分为格子，用传递函数映射平均亮度；支持边界/角点纹理选区与圆形几何区域的表达式灰度控制。'
  }
];
