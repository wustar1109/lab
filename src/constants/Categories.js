// Highlighted sidebar items
export const NEW = [
  'Line Sidebar',
  'Strands',
  'Side Rays',
  'Dot Field',
  'Plasma Wave',
  'Lightfall',
  'Ferrofluid',
  'Border Glow',
  'Soft Aurora',
  'Radar',
  'Line Waves'
];
export const UPDATED = [];

/** Display labels for category / subcategory names (URLs keep English `name`) */
export const CATEGORY_LABELS = {
  'Get Started': '开始使用',
  'Text Animations': '文字动画',
  Animations: '动画',
  Components: '组件',
  Introduction: '介绍',
  Installation: '安装',
  MCP: 'MCP',
  Index: '索引'
};

export const getCategoryLabel = name => CATEGORY_LABELS[name] || name;

// Used for main sidebar navigation
export const CATEGORIES = [
  {
    name: 'Get Started',
    subcategories: ['Introduction', 'Installation', 'MCP', 'Index']
  },
  {
    name: 'Text Animations',
    subcategories: [
      'Split Text',
      'Blur Text',
      'Circular Text',
      'Text Type',
      'Shuffle',
      'Shiny Text',
      'Text Pressure',
      'Curved Loop',
      'Fuzzy Text',
      'Gradient Text',
      'Falling Text',
      'Text Cursor',
      'Decrypted Text',
      'True Focus',
      'Scroll Float',
      'Scroll Reveal',
      'ASCII Text',
      'Scrambled Text',
      'Rotating Text',
      'Glitch Text',
      'Scroll Velocity',
      'Variable Proximity',
      'Count Up'
    ]
  },
  {
    name: 'Animations',
    subcategories: [
      'Animated Content',
      'Fade Content',
      'Electric Border',
      'Orbit Images',
      'Pixel Transition',
      'Glare Hover',
      'Antigravity',
      'Logo Loop',
      'Target Cursor',
      'Magic Rings',
      'Laser Flow',
      'Magnet Lines',
      'Ghost Cursor',
      'Gradual Blur',
      'Click Spark',
      'Magnet',
      'Strands',
      'Sticker Peel',
      'Pixel Trail',
      'Cubes',
      'Metallic Paint',
      'Noise',
      'Shape Blur',
      'Crosshair',
      'Image Trail',
      'Ribbons',
      'Splash Cursor',
      'Meta Balls',
      'Blob Cursor',
      'Star Border'
    ]
  },
  {
    name: 'Components',
    subcategories: [
      'Line Sidebar',
      'Animated List',
      'Scroll Stack',
      'Bubble Menu',
      'Magic Bento',
      'Circular Gallery',
      'Reflective Card',
      'Card Nav',
      'Stack',
      'Fluid Glass',
      'Pill Nav',
      'Tilted Card',
      'Masonry',
      'Glass Surface',
      'Dome Gallery',
      'Chroma Grid',
      'Folder',
      'Staggered Menu',
      'Model Viewer',
      'Lanyard',
      'Profile Card',
      'Dock',
      'Gooey Nav',
      'Pixel Card',
      'Carousel',
      'Spotlight Card',
      'Border Glow',
      'Flying Posters',
      'Card Swap',
      'Glass Icons',
      'Decay Card',
      'Flowing Menu',
      'Elastic Slider',
      'Counter',
      'Infinite Menu',
      'Stepper',
      'Bounce Cards'
    ]
  }
];
