import { Box, Flex, Text, Icon, useBreakpointValue } from '@chakra-ui/react';
import { useState, useCallback, useRef, useEffect } from 'react';
import { Settings, ChevronUp } from 'lucide-react';
import Controls from './Controls';
import Canvas from './Canvas';
import { renderGrayFill } from './engine';
import { createInitialState, createSelLayer, createRegion } from './types';
import { toaster } from '../../components/setup/toaster';

export default function GrayFill({ toolSelector }) {
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

  const [image, setImage] = useState(null);
  const [state, setState] = useState(createInitialState);
  const [resultCanvas, setResultCanvas] = useState(null);
  const [overlayCanvas, setOverlayCanvas] = useState(null);
  const [stats, setStats] = useState('');
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const renderTimer = useRef(null);
  const sourceDataRef = useRef(null);

  const {
    cell,
    expr,
    preset,
    showGrid,
    live,
    drawMode,
    regions,
    selLayers,
    selType,
    umPerPx,
    targetUm,
    error
  } = state;

  const update = useCallback(patch => {
    setState(s => ({ ...s, ...patch }));
  }, []);

  const loadImageFile = useCallback(file => {
    if (!file || !file.type.startsWith('image/')) {
      toaster.create({ title: '无效文件', description: '请选择图片文件。', type: 'error' });
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      sourceDataRef.current = null;
      update({ regions: [], selLayers: [], error: '' });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      toaster.create({ title: '加载失败', description: '无法加载该图片。', type: 'error' });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [update]);

  const getSourceData = useCallback(() => {
    if (!image) return null;
    if (sourceDataRef.current && sourceDataRef.current.w === image.naturalWidth) {
      return sourceDataRef.current;
    }
    const tmp = document.createElement('canvas');
    tmp.width = image.naturalWidth;
    tmp.height = image.naturalHeight;
    const ctx = tmp.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    const data = ctx.getImageData(0, 0, tmp.width, tmp.height);
    sourceDataRef.current = { data, w: tmp.width, h: tmp.height };
    return sourceDataRef.current;
  }, [image]);

  const doRender = useCallback(() => {
    if (!image) return;
    const src = getSourceData();
    if (!src) return;

    try {
      const out = renderGrayFill({
        sourceImageData: src.data,
        sourceWidth: src.w,
        sourceHeight: src.h,
        cell,
        expr,
        regions,
        selLayers,
        showGrid
      });

      const rc = document.createElement('canvas');
      rc.width = out.width;
      rc.height = out.height;
      const rctx = rc.getContext('2d');
      rctx.putImageData(out.result, 0, 0);

      if (showGrid && cell >= 4) {
        rctx.strokeStyle = 'rgba(80,120,180,0.35)';
        rctx.beginPath();
        for (let i = 0; i <= out.NX; i++) {
          rctx.moveTo(i * cell + 0.5, 0);
          rctx.lineTo(i * cell + 0.5, out.height);
        }
        for (let j = 0; j <= out.NY; j++) {
          rctx.moveTo(0, j * cell + 0.5);
          rctx.lineTo(out.width, j * cell + 0.5);
        }
        rctx.stroke();
      }

      // Region outlines
      if (out.regions.length) {
        rctx.strokeStyle = 'rgba(79,156,249,0.8)';
        rctx.setLineDash([6, 4]);
        for (const rg of out.regions) {
          rctx.beginPath();
          rctx.ellipse(
            rg.cx * out.width,
            rg.cy * out.height,
            rg.rad * out.width,
            rg.rad * out.height,
            0,
            0,
            2 * Math.PI
          );
          rctx.stroke();
        }
        rctx.setLineDash([]);
      }

      let oc = null;
      if (out.overlay) {
        oc = document.createElement('canvas');
        oc.width = out.NX;
        oc.height = out.NY;
        oc.getContext('2d').putImageData(out.overlay, 0, 0);
      }

      setResultCanvas(rc);
      setOverlayCanvas(oc);
      update({ error: '' });

      const um = cell * (umPerPx || 0);
      const phys = um > 0 ? ` (≈ ${um.toFixed(0)} µm)` : '';
      setStats(
        `网格 ${out.NX}\u00d7${out.NY} = ${out.NX * out.NY} 格 | 格子 ${cell}px${phys} | 输出 ${out.width}\u00d7${out.height} | 纹理选区 ${selLayers.length} 个 | 几何区域 ${regions.length} 个`
      );
    } catch (e) {
      update({ error: e.message || String(e) });
    }
  }, [image, getSourceData, cell, expr, regions, selLayers, showGrid, umPerPx, update]);

  // Live render with debounce
  useEffect(() => {
    if (!image || !live) return;
    clearTimeout(renderTimer.current);
    renderTimer.current = setTimeout(doRender, 80);
    return () => clearTimeout(renderTimer.current);
  }, [image, live, cell, expr, regions, selLayers, showGrid, doRender]);

  // Initial render when image loads
  useEffect(() => {
    if (image && !live) doRender();
  }, [image]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePresetChange = v => {
    if (v === 'custom') {
      update({ preset: 'custom' });
    } else {
      update({ preset: v, expr: v });
    }
  };

  const handleExprChange = v => {
    update({ expr: v, preset: 'custom' });
  };

  const handleExport = () => {
    const el = canvasRef.current?.getEffectCanvas?.() || resultCanvas;
    if (!el) {
      toaster.create({ title: '暂无可导出内容', type: 'warning' });
      return;
    }
    const a = document.createElement('a');
    a.download = `gray-fill-${Date.now()}.png`;
    a.href = el.toDataURL('image/png');
    a.click();
  };

  const controlsProps = {
    image,
    cell,
    expr,
    preset,
    showGrid,
    live,
    drawMode,
    regions,
    selLayers,
    selType,
    umPerPx,
    targetUm,
    error,
    toolSelector,
    onImageLoad: loadImageFile,
    onClearImage: () => {
      setImage(null);
      setResultCanvas(null);
      setOverlayCanvas(null);
      setStats('');
      sourceDataRef.current = null;
    },
    onCellChange: v => update({ cell: v }),
    onExprChange: handleExprChange,
    onPresetChange: handlePresetChange,
    onShowGridChange: v => update({ showGrid: v }),
    onLiveChange: v => update({ live: v }),
    onDrawModeChange: v => update({ drawMode: v }),
    onSelTypeChange: v => update({ selType: v }),
    onAddSelLayer: () => update({ selLayers: [...selLayers, createSelLayer(selType)] }),
    onUpdateSelLayer: (id, patch) =>
      update({ selLayers: selLayers.map(L => (L.id === id ? { ...L, ...patch } : L)) }),
    onRemoveSelLayer: id => update({ selLayers: selLayers.filter(L => L.id !== id) }),
    onUpdateRegion: (id, patch) =>
      update({ regions: regions.map(r => (r.id === id ? { ...r, ...patch } : r)) }),
    onRemoveRegion: id => update({ regions: regions.filter(r => r.id !== id) }),
    onUmPerPxChange: v => update({ umPerPx: v }),
    onTargetUmChange: v => update({ targetUm: v }),
    onRender: doRender,
    onExport: handleExport
  };

  return (
    <Flex gap={{ base: 0, lg: 4 }} h="100%" direction={{ base: 'column', lg: 'row' }}>
      <Box
        w="300px"
        flexShrink={0}
        h="100%"
        overflow="hidden"
        display={{ base: 'none', lg: 'flex' }}
        flexDirection="column"
        bg="var(--bg-card)"
        border="1px solid var(--border-primary)"
        borderRadius="16px"
        p={4}
      >
        <Controls {...controlsProps} />
      </Box>

      <Box
        flex={1}
        position="relative"
        borderRadius={{ base: '12px', lg: '16px' }}
        overflow="hidden"
        border="1px solid var(--border-primary)"
        bg="var(--bg-body)"
        maxWidth="1920px"
        margin="0 auto"
        width="100%"
        minH={{ base: '400px', lg: 'auto' }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={e => {
            const f = e.target.files?.[0];
            if (f) loadImageFile(f);
            e.target.value = '';
          }}
        />
        <Canvas
          ref={canvasRef}
          image={image}
          resultCanvas={resultCanvas}
          overlayCanvas={overlayCanvas}
          drawMode={drawMode}
          onRegionAdd={(cx, cy, rad) =>
            update({ regions: [...regions, createRegion(cx, cy, rad)] })
          }
          onImageDrop={loadImageFile}
          onImagePick={() => fileInputRef.current?.click()}
          stats={stats}
        />

        <Flex
          as="button"
          display={{ base: 'flex', lg: 'none' }}
          position="absolute"
          bottom={4}
          right={4}
          align="center"
          gap={2}
          bg="var(--color-primary)"
          px={4}
          py={2.5}
          borderRadius="12px"
          cursor="pointer"
          onClick={() => setMobileControlsOpen(true)}
          boxShadow="0 4px 20px rgba(168, 85, 247, 0.4)"
          _active={{ transform: 'scale(0.95)' }}
          transition="transform 0.1s"
          zIndex={10}
        >
          <Icon as={Settings} boxSize={4} color="#fff" />
          <Text fontSize="13px" fontWeight={600} color="#fff">
            控制面板
          </Text>
        </Flex>
      </Box>

      {isMobile && (
        <>
          <Box
            position="fixed"
            top={0}
            left={0}
            right={0}
            bottom={0}
            bg="rgba(0, 0, 0, 0.6)"
            opacity={mobileControlsOpen ? 1 : 0}
            visibility={mobileControlsOpen ? 'visible' : 'hidden'}
            transition="all 0.3s"
            zIndex={999}
            onClick={() => setMobileControlsOpen(false)}
          />
          <Box
            position="fixed"
            bottom={0}
            left={0}
            right={0}
            bg="var(--bg-card)"
            borderTop="1px solid var(--border-primary)"
            borderTopRadius="24px"
            transform={mobileControlsOpen ? 'translateY(0)' : 'translateY(100%)'}
            transition="transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
            zIndex={1000}
            maxH="85vh"
            overflow="hidden"
            display="flex"
            flexDirection="column"
          >
            <Flex justify="center" pt={3} pb={2} cursor="pointer" onClick={() => setMobileControlsOpen(false)}>
              <Box w="40px" h="4px" bg="var(--border-primary)" borderRadius="2px" />
            </Flex>
            <Flex align="center" justify="space-between" px={4} pb={3} borderBottom="1px solid var(--border-primary)">
              <Text fontSize="16px" fontWeight={700} color="var(--text-primary)">
                控制面板
              </Text>
              <Flex
                as="button"
                align="center"
                justify="center"
                w={8}
                h={8}
                borderRadius="8px"
                bg="var(--bg-elevated)"
                cursor="pointer"
                onClick={() => setMobileControlsOpen(false)}
              >
                <Icon as={ChevronUp} boxSize={5} color="var(--text-muted)" />
              </Flex>
            </Flex>
            <Box flex={1} overflow="hidden" px={4} py={4}>
              <Controls {...controlsProps} toolSelector={null} />
            </Box>
          </Box>
        </>
      )}
    </Flex>
  );
}
