import { Box, Flex, Text, Icon } from '@chakra-ui/react';
import { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Eye, Columns2 } from 'lucide-react';

const GrayFillCanvas = forwardRef(function GrayFillCanvas(
  {
    image,
    resultCanvas,
    overlayCanvas,
    drawMode,
    onRegionAdd,
    onImageDrop,
    onImagePick,
    stats
  },
  ref
) {
  const viewerRef = useRef(null);
  const stageRef = useRef(null);
  const effectRef = useRef(null);
  const origRef = useRef(null);
  const dividerRef = useRef(null);

  const viewRef = useRef({ scale: 1, px: 0, py: 0, split: 0.5, splitOn: true, showOrig: false });
  const [, force] = useState(0);
  const panDrag = useRef(null);
  const divDrag = useRef(false);
  const circleDrag = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  useImperativeHandle(ref, () => ({
    fitView,
    getEffectCanvas: () => effectRef.current
  }));

  const applyView = useCallback(() => {
    const view = viewRef.current;
    const viewer = viewerRef.current;
    const stage = stageRef.current;
    const divider = dividerRef.current;
    const orig = origRef.current;
    const effect = effectRef.current;
    if (!viewer || !stage) return;

    stage.style.transform = `translate(${view.px}px, ${view.py}px) scale(${view.scale})`;
    if (divider) {
      divider.style.left = `${view.split * viewer.clientWidth}px`;
      divider.style.display = view.splitOn && !view.showOrig ? '' : 'none';
    }
    if (orig && effect) {
      if (view.showOrig) {
        orig.style.display = '';
        orig.style.clipPath = 'none';
      } else if (!view.splitOn) {
        orig.style.display = 'none';
      } else {
        orig.style.display = '';
        const localX = (view.split * viewer.clientWidth - view.px) / view.scale;
        orig.style.clipPath = `inset(0 ${Math.max(0, effect.width - localX)}px 0 0)`;
      }
    }
    force(n => n + 1);
  }, []);

  const fitView = useCallback(() => {
    const viewer = viewerRef.current;
    const effect = effectRef.current;
    if (!viewer || !effect || !effect.width) return;
    const vw = viewer.clientWidth;
    const vh = viewer.clientHeight;
    const view = viewRef.current;
    view.scale = Math.min(vw / effect.width, vh / effect.height) * 0.95;
    view.px = (vw - effect.width * view.scale) / 2;
    view.py = (vh - effect.height * view.scale) / 2;
    applyView();
  }, [applyView]);

  // Sync result / overlay canvases into display canvases
  useEffect(() => {
    const effect = effectRef.current;
    const orig = origRef.current;
    if (!effect || !orig || !resultCanvas) return;

    effect.width = resultCanvas.width;
    effect.height = resultCanvas.height;
    const ectx = effect.getContext('2d');
    ectx.clearRect(0, 0, effect.width, effect.height);
    ectx.drawImage(resultCanvas, 0, 0);

    orig.width = resultCanvas.width;
    orig.height = resultCanvas.height;
    const octx = orig.getContext('2d');
    octx.clearRect(0, 0, orig.width, orig.height);
    if (image) {
      octx.drawImage(image, 0, 0, resultCanvas.width, resultCanvas.height);
    }
    if (overlayCanvas) {
      octx.imageSmoothingEnabled = false;
      octx.drawImage(overlayCanvas, 0, 0, resultCanvas.width, resultCanvas.height);
    }
    fitView();
  }, [resultCanvas, overlayCanvas, image, fitView]);

  useEffect(() => {
    const onResize = () => applyView();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [applyView]);

  const zoomAt = (cx, cy, factor) => {
    const view = viewRef.current;
    const ns = Math.min(12, Math.max(0.03, view.scale * factor));
    view.px = cx - ((cx - view.px) * ns) / view.scale;
    view.py = cy - ((cy - view.py) * ns) / view.scale;
    view.scale = ns;
    applyView();
  };

  const handleWheel = e => {
    e.preventDefault();
    const rect = viewerRef.current.getBoundingClientRect();
    zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.15 : 1 / 1.15);
  };

  const toNorm = (clientX, clientY) => {
    const effect = effectRef.current;
    const view = viewRef.current;
    const rect = viewerRef.current.getBoundingClientRect();
    const lx = (clientX - rect.left - view.px) / view.scale;
    const ly = (clientY - rect.top - view.py) / view.scale;
    return { x: lx / effect.width, y: ly / effect.height };
  };

  const onPointerDown = e => {
    if (e.target.closest('.gf-divider')) return;
    // 无图时不拦截，交给空状态区处理点击上传
    if (!image) return;
    if (drawMode) {
      circleDrag.current = toNorm(e.clientX, e.clientY);
      viewerRef.current.setPointerCapture(e.pointerId);
      return;
    }
    const view = viewRef.current;
    panDrag.current = { x: e.clientX, y: e.clientY, px: view.px, py: view.py };
    viewerRef.current.classList.add('panning');
    viewerRef.current.setPointerCapture(e.pointerId);
  };

  const handleFileDrop = e => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) onImageDrop?.(f);
  };

  const handleDragOver = e => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragOver) setDragOver(true);
  };

  const handleDragLeave = e => {
    e.preventDefault();
    // 仅当真正离开 viewer 时取消高亮
    if (!viewerRef.current?.contains(e.relatedTarget)) setDragOver(false);
  };

  const onPointerMove = e => {
    if (panDrag.current) {
      const view = viewRef.current;
      view.px = panDrag.current.px + e.clientX - panDrag.current.x;
      view.py = panDrag.current.py + e.clientY - panDrag.current.y;
      applyView();
    }
  };

  const onPointerUp = e => {
    if (circleDrag.current) {
      const end = toNorm(e.clientX, e.clientY);
      const rad = Math.hypot(end.x - circleDrag.current.x, end.y - circleDrag.current.y);
      if (rad > 0.01) onRegionAdd?.(circleDrag.current.x, circleDrag.current.y, rad);
      circleDrag.current = null;
    }
    panDrag.current = null;
    viewerRef.current?.classList.remove('panning');
  };

  const onDivDown = e => {
    divDrag.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.stopPropagation();
  };
  const onDivMove = e => {
    if (!divDrag.current) return;
    const rect = viewerRef.current.getBoundingClientRect();
    viewRef.current.split = Math.min(0.98, Math.max(0.02, (e.clientX - rect.left) / rect.width));
    applyView();
  };
  const onDivUp = () => {
    divDrag.current = false;
  };

  const view = viewRef.current;
  const hasImage = !!image;

  return (
    <Box h="100%" display="flex" flexDirection="column" position="relative">
      <Box
        ref={viewerRef}
        className={drawMode ? 'gf-viewer drawing' : 'gf-viewer'}
        flex={1}
        position="relative"
        overflow="hidden"
        bg="#0a0c0f"
        cursor={!hasImage ? 'pointer' : drawMode ? 'crosshair' : 'grab'}
        border={dragOver ? '2px dashed var(--color-primary)' : '2px solid transparent'}
        onWheel={hasImage ? handleWheel : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleFileDrop}
      >
        {!hasImage && (
          <Flex
            position="absolute"
            inset={0}
            align="center"
            justify="center"
            direction="column"
            gap={3}
            zIndex={2}
            cursor="pointer"
            bg={dragOver ? 'rgba(82, 39, 255, 0.08)' : 'transparent'}
            onClick={e => {
              e.stopPropagation();
              onImagePick?.();
            }}
            onPointerDown={e => e.stopPropagation()}
          >
            <Text color={dragOver ? 'var(--color-primary)' : 'var(--text-muted)'} fontSize="14px">
              {dragOver ? '松开以上传图片' : '拖入图片到此处，或点击上传'}
            </Text>
            <Text color="var(--text-muted)" fontSize="12px" opacity={0.7}>
              函数控制灰度格子填充
            </Text>
          </Flex>
        )}

        <Box ref={stageRef} className="gf-stage" position="absolute" top={0} left={0} transformOrigin="0 0">
          <canvas ref={effectRef} style={{ display: 'block' }} />
          <canvas
            ref={origRef}
            style={{ display: 'block', position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          />
        </Box>

        <Box
          ref={dividerRef}
          className="gf-divider"
          position="absolute"
          top={0}
          bottom={0}
          w="24px"
          ml="-12px"
          cursor="ew-resize"
          zIndex={5}
          onPointerDown={onDivDown}
          onPointerMove={onDivMove}
          onPointerUp={onDivUp}
          display={hasImage ? undefined : 'none'}
        >
          <Box
            position="absolute"
            top={0}
            bottom={0}
            left="50%"
            w="2px"
            ml="-1px"
            bg="#fff"
            boxShadow="0 0 6px rgba(0,0,0,.6)"
          />
          <Flex
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            w="34px"
            h="34px"
            borderRadius="50%"
            bg="#fff"
            boxShadow="0 2px 10px rgba(0,0,0,.45)"
            align="center"
            justify="center"
            color="#444"
          >
            <Icon as={Columns2} boxSize={3.5} />
          </Flex>
        </Box>

        {hasImage && (view.splitOn || view.showOrig) && (
          <Text
            position="absolute"
            top="10px"
            left="10px"
            zIndex={6}
            fontSize="11px"
            px="9px"
            py="3px"
            borderRadius="5px"
            bg="rgba(20,24,30,.85)"
            color="#dfe5ec"
            letterSpacing="1px"
            pointerEvents="none"
          >
            原图
          </Text>
        )}
        {hasImage && view.splitOn && !view.showOrig && (
          <Text
            position="absolute"
            top="10px"
            right="10px"
            zIndex={6}
            fontSize="11px"
            px="9px"
            py="3px"
            borderRadius="5px"
            bg="#7c5cff"
            color="#fff"
            letterSpacing="1px"
            pointerEvents="none"
          >
            效果
          </Text>
        )}
      </Box>

      <Flex align="center" justify="center" gap={1} py={2} flexShrink={0}>
        <Flex
          align="center"
          gap={1}
          bg="var(--bg-elevated)"
          border="1px solid var(--border-primary)"
          borderRadius="999px"
          px={3}
          py={1}
        >
          <ToolBtn
            icon={ZoomOut}
            title="缩小"
            onClick={() =>
              zoomAt(
                viewerRef.current.clientWidth / 2,
                viewerRef.current.clientHeight / 2,
                1 / 1.25
              )
            }
          />
          <Text fontSize="12px" color="var(--text-primary)" minW="42px" textAlign="center">
            {Math.round(view.scale * 100)}%
          </Text>
          <ToolBtn
            icon={ZoomIn}
            title="放大"
            onClick={() =>
              zoomAt(viewerRef.current.clientWidth / 2, viewerRef.current.clientHeight / 2, 1.25)
            }
          />
          <Box w="1px" h="18px" bg="var(--border-primary)" mx={1} />
          <ToolBtn icon={Maximize2} title="适应窗口" onClick={fitView} />
          <Box w="1px" h="18px" bg="var(--border-primary)" mx={1} />
          <ToolBtn
            icon={Eye}
            title="查看原图"
            active={view.showOrig}
            onClick={() => {
              view.showOrig = !view.showOrig;
              applyView();
            }}
          />
          <ToolBtn
            icon={Columns2}
            title="对比分割"
            active={view.splitOn}
            onClick={() => {
              view.splitOn = !view.splitOn;
              applyView();
            }}
          />
        </Flex>
      </Flex>

      {stats && (
        <Text fontSize="11px" color="var(--text-muted)" textAlign="center" pb={2} px={3}>
          {stats}
        </Text>
      )}
    </Box>
  );
});

function ToolBtn({ icon: IconComp, title, onClick, active }) {
  return (
    <Flex
      as="button"
      type="button"
      title={title}
      align="center"
      justify="center"
      w="30px"
      h="30px"
      borderRadius="7px"
      bg={active ? 'var(--color-primary)' : 'transparent'}
      color={active ? '#fff' : 'var(--text-muted)'}
      cursor="pointer"
      onClick={onClick}
      _hover={{ color: active ? '#fff' : 'var(--text-primary)', bg: active ? 'var(--color-primary)' : 'rgba(255,255,255,.06)' }}
    >
      <Icon as={IconComp} boxSize={4} />
    </Flex>
  );
}

export default GrayFillCanvas;
