import { Box, Flex, Text, Icon, Textarea, Input } from '@chakra-ui/react';
import {
  Upload,
  Download,
  Plus,
  Trash2,
  Grid3x3,
  Circle,
  Layers,
  FunctionSquare,
  SlidersHorizontal,
  ChevronUp
} from 'lucide-react';
import { useRef, useState } from 'react';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import {
  PRESETS,
  SEL_TYPES,
  SEL_PRESETS,
  CURVE_OPTIONS,
  TYPE_NAMES
} from './types';

const CollapsibleSection = ({ title, icon: IconComponent, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Box mb={4}>
      <Flex
        as="button"
        type="button"
        align="center"
        gap={1.5}
        mb={open ? 3 : 0}
        onClick={() => setOpen(o => !o)}
        cursor="pointer"
        w="100%"
      >
        {IconComponent && <Icon as={IconComponent} boxSize={3} color="var(--text-muted)" />}
        <Text
          fontSize="11px"
          fontWeight={600}
          color="var(--text-muted)"
          letterSpacing="0.06em"
          textTransform="uppercase"
          flex={1}
          textAlign="left"
        >
          {title}
        </Text>
        <Icon
          as={ChevronUp}
          boxSize={3.5}
          color="var(--text-muted)"
          transform={open ? 'rotate(0deg)' : 'rotate(180deg)'}
          transition="transform 0.2s"
        />
      </Flex>
      {open && children}
    </Box>
  );
};

export default function Controls({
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
  onImageLoad,
  onClearImage,
  onCellChange,
  onExprChange,
  onPresetChange,
  onShowGridChange,
  onLiveChange,
  onDrawModeChange,
  onSelTypeChange,
  onAddSelLayer,
  onUpdateSelLayer,
  onRemoveSelLayer,
  onUpdateRegion,
  onRemoveRegion,
  onUmPerPxChange,
  onTargetUmChange,
  onRender,
  onExport
}) {
  const fileRef = useRef(null);

  const handleFile = e => {
    const f = e.target.files?.[0];
    if (f) onImageLoad(f);
    e.target.value = '';
  };

  return (
    <Flex direction="column" h="100%" overflow="hidden">
      {toolSelector && (
        <Box mb={3} flexShrink={0}>
          {toolSelector}
        </Box>
      )}

      <Box flex={1} overflowY="auto" overflowX="hidden" pr={1} className="gf-controls-scroll">
        <CollapsibleSection title="图片" icon={Upload}>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
          <Flex
            role="button"
            tabIndex={0}
            direction="column"
            align="center"
            justify="center"
            gap={1}
            w="100%"
            py={4}
            px={3}
            border="1.5px dashed var(--border-primary)"
            borderRadius="10px"
            cursor="pointer"
            color="var(--text-muted)"
            fontSize="12px"
            onClick={() => fileRef.current?.click()}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileRef.current?.click();
              }
            }}
            onDragOver={e => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.style.borderColor = 'var(--color-primary)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onDragLeave={e => {
              e.preventDefault();
              e.currentTarget.style.borderColor = '';
              e.currentTarget.style.color = '';
            }}
            onDrop={e => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.style.borderColor = '';
              e.currentTarget.style.color = '';
              const f = e.dataTransfer?.files?.[0];
              if (f) onImageLoad(f);
            }}
            _hover={{ borderColor: 'var(--color-primary)', color: 'var(--text-primary)' }}
          >
            <Icon as={Upload} boxSize={4} />
            {image ? '更换图片' : '点击或拖入图片'}
          </Flex>
          {image && (
            <Flex mt={2} gap={2}>
              <Text fontSize="11px" color="var(--text-muted)" flex={1}>
                {image.naturalWidth} {'\u00d7'} {image.naturalHeight}
              </Text>
              <Text
                as="button"
                fontSize="11px"
                color="#ff7b72"
                cursor="pointer"
                onClick={onClearImage}
              >
                清除
              </Text>
            </Flex>
          )}
        </CollapsibleSection>

        <CollapsibleSection title="格子大小" icon={Grid3x3}>
          <PreviewSlider
            title="格子（像素）"
            min={1}
            max={Math.max(40, cell)}
            step={1}
            value={cell}
            onChange={onCellChange}
          />
          <Flex gap={2} mt={2} align="center">
            <Text fontSize="11px" color="var(--text-muted)" whiteSpace="nowrap">
              {'\u00b5m/px'}
            </Text>
            <Input
              type="number"
              value={umPerPx}
              onChange={e => onUmPerPxChange(+e.target.value || 0)}
              size="sm"
              bg="var(--bg-elevated)"
              border="1px solid var(--border-primary)"
              borderRadius="6px"
              color="var(--text-primary)"
              fontSize="12px"
              h="32px"
              w="72px"
            />
            <Text fontSize="11px" color="var(--text-muted)">
              {'\u2248'} {(cell * umPerPx).toFixed(0)} {'\u00b5m'}
            </Text>
          </Flex>
          <Flex gap={2} mt={2} align="center">
            <Text fontSize="11px" color="var(--text-muted)" whiteSpace="nowrap">
              目标 {'\u00b5m'}
            </Text>
            <Input
              type="number"
              value={targetUm}
              placeholder="如 50"
              onChange={e => onTargetUmChange(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const t = +targetUm;
                  if (t > 0 && umPerPx > 0) onCellChange(Math.max(1, Math.round(t / umPerPx)));
                }
              }}
              size="sm"
              bg="var(--bg-elevated)"
              border="1px solid var(--border-primary)"
              borderRadius="6px"
              color="var(--text-primary)"
              fontSize="12px"
              h="32px"
              flex={1}
            />
          </Flex>
        </CollapsibleSection>

        <CollapsibleSection title="传递函数" icon={FunctionSquare}>
          <PreviewSelect
            title="预设函数"
            options={PRESETS}
            value={preset}
            onChange={v => onPresetChange(v)}
          />
          <Box mt={2}>
            <Text fontSize="11px" color="var(--text-muted)" mb={1}>
              表达式（变量: v x y r gx gy nx ny edge corner）
            </Text>
            <Textarea
              value={expr}
              onChange={e => onExprChange(e.target.value)}
              spellCheck={false}
              fontFamily="Consolas, monospace"
              fontSize="12px"
              bg="var(--bg-elevated)"
              border="1px solid var(--border-primary)"
              borderRadius="6px"
              color="var(--text-primary)"
              minH="56px"
              _focus={{ borderColor: 'var(--color-primary)', boxShadow: 'none' }}
            />
            {error && (
              <Text fontSize="11px" color="#ff7b72" mt={1} whiteSpace="pre-wrap">
                {error}
              </Text>
            )}
          </Box>
        </CollapsibleSection>

        <CollapsibleSection title="局部纹理选区" icon={Layers} defaultOpen={false}>
          <Flex gap={2} mb={2}>
            <Box flex={1}>
              <PreviewSelect
                title="类型"
                options={SEL_TYPES}
                value={selType}
                onChange={onSelTypeChange}
              />
            </Box>
            <Flex
              as="button"
              type="button"
              align="center"
              gap={1}
              px={3}
              h="36px"
              alignSelf="flex-end"
              bg="var(--bg-elevated)"
              border="1px solid var(--border-primary)"
              borderRadius="6px"
              cursor="pointer"
              fontSize="12px"
              color="var(--text-primary)"
              onClick={onAddSelLayer}
              _hover={{ borderColor: 'var(--color-primary)' }}
            >
              <Icon as={Plus} boxSize={3.5} />
              添加
            </Flex>
          </Flex>

          {selLayers.map((L, idx) => (
            <Box
              key={L.id}
              mb={3}
              p={3}
              bg="var(--bg-elevated)"
              border="1px solid var(--border-primary)"
              borderRadius="8px"
            >
              <Flex justify="space-between" align="center" mb={2}>
                <Text fontSize="12px" color="var(--color-primary)" fontWeight={600}>
                  选区 {idx + 1} {'\u00b7'} {TYPE_NAMES[L.type]}
                </Text>
                <Flex
                  as="button"
                  type="button"
                  onClick={() => onRemoveSelLayer(L.id)}
                  cursor="pointer"
                  color="var(--text-muted)"
                  _hover={{ color: '#ff7b72' }}
                >
                  <Icon as={Trash2} boxSize={3.5} />
                </Flex>
              </Flex>

              <PreviewSlider
                title="阈值"
                min={0}
                max={1}
                step={0.01}
                value={L.thresh}
                onChange={v => onUpdateSelLayer(L.id, { thresh: v })}
              />
              <PreviewSlider
                title="柔和"
                min={0.01}
                max={0.5}
                step={0.01}
                value={L.soft}
                onChange={v => onUpdateSelLayer(L.id, { soft: v })}
              />
              <PreviewSlider
                title="平滑"
                min={0}
                max={10}
                step={0.01}
                value={L.smooth}
                onChange={v => onUpdateSelLayer(L.id, { smooth: v })}
              />
              <PreviewSlider
                title="移动边缘"
                min={-4}
                max={4}
                step={0.01}
                value={L.expand}
                onChange={v => onUpdateSelLayer(L.id, { expand: v })}
              />
              <PreviewSlider
                title="羽化"
                min={0}
                max={10}
                step={0.01}
                value={L.feather}
                onChange={v => onUpdateSelLayer(L.id, { feather: v })}
              />
              <PreviewSlider
                title="对比度"
                min={0}
                max={1}
                step={0.01}
                value={L.contrast}
                onChange={v => onUpdateSelLayer(L.id, { contrast: v })}
              />
              <PreviewSlider
                title="融合"
                min={0}
                max={1}
                step={0.01}
                value={L.blend}
                onChange={v => onUpdateSelLayer(L.id, { blend: v })}
              />
              <Box mt={1}>
                <PreviewSelect
                  title="渐变"
                  options={CURVE_OPTIONS}
                  value={L.curve}
                  onChange={v => onUpdateSelLayer(L.id, { curve: v })}
                />
              </Box>
              <Box mt={2}>
                <PreviewSwitch
                  title="反选"
                  isChecked={L.invert}
                  onChange={v => onUpdateSelLayer(L.id, { invert: v })}
                />
                <PreviewSwitch
                  title="左侧原图上高亮选区"
                  isChecked={L.preview}
                  onChange={v => onUpdateSelLayer(L.id, { preview: v })}
                />
                <PreviewSwitch
                  title="查看黑白蒙版"
                  isChecked={L.maskView}
                  onChange={v => onUpdateSelLayer(L.id, { maskView: v })}
                />
                <PreviewSwitch
                  title="应用灰度变化"
                  isChecked={L.applyGray !== false}
                  onChange={v => onUpdateSelLayer(L.id, { applyGray: v })}
                />
              </Box>
              {L.applyGray !== false && (
                <>
                  <Box mt={1}>
                    <PreviewSelect
                      title="灰度预设"
                      options={SEL_PRESETS}
                      value={SEL_PRESETS.some(p => p.value === L.expr) ? L.expr : 'custom'}
                      onChange={v => {
                        if (v !== 'custom') onUpdateSelLayer(L.id, { expr: v });
                      }}
                    />
                  </Box>
                  <Input
                    mt={2}
                    value={L.expr}
                    onChange={e => onUpdateSelLayer(L.id, { expr: e.target.value })}
                    spellCheck={false}
                    fontFamily="Consolas, monospace"
                    fontSize="12px"
                    bg="var(--bg-body)"
                    border="1px solid var(--border-primary)"
                    borderRadius="6px"
                    color="var(--text-primary)"
                    h="32px"
                  />
                </>
              )}
            </Box>
          ))}
        </CollapsibleSection>

        <CollapsibleSection title="几何选区" icon={Circle} defaultOpen={false}>
          <PreviewSwitch title="启用画圆模式" isChecked={drawMode} onChange={onDrawModeChange} />
          <Text fontSize="11px" color="var(--text-muted)" mt={1} mb={2}>
            勾选后在画布上拖拽添加圆形区域。
          </Text>
          {regions.map((rg, i) => (
            <Box
              key={rg.id}
              mb={2}
              p={3}
              bg="var(--bg-elevated)"
              border="1px solid var(--border-primary)"
              borderRadius="8px"
            >
              <Flex justify="space-between" align="center" mb={2}>
                <Text fontSize="12px" color="var(--color-primary)">
                  圆形区域 {i + 1} ({rg.cx.toFixed(2)}, {rg.cy.toFixed(2)}) r={rg.rad.toFixed(2)}
                </Text>
                <Flex
                  as="button"
                  type="button"
                  onClick={() => onRemoveRegion(rg.id)}
                  cursor="pointer"
                  color="var(--text-muted)"
                  _hover={{ color: '#ff7b72' }}
                >
                  <Icon as={Trash2} boxSize={3.5} />
                </Flex>
              </Flex>
              <Input
                value={rg.expr}
                onChange={e => onUpdateRegion(rg.id, { expr: e.target.value })}
                spellCheck={false}
                fontFamily="Consolas, monospace"
                fontSize="12px"
                bg="var(--bg-body)"
                border="1px solid var(--border-primary)"
                borderRadius="6px"
                color="var(--text-primary)"
                h="32px"
                mb={2}
              />
              <PreviewSlider
                title="羽化"
                min={0}
                max={0.3}
                step={0.01}
                value={rg.feather}
                onChange={v => onUpdateRegion(rg.id, { feather: v })}
              />
            </Box>
          ))}
        </CollapsibleSection>

        <CollapsibleSection title="选项" icon={SlidersHorizontal} defaultOpen={false}>
          <PreviewSwitch title="显示格线" isChecked={showGrid} onChange={onShowGridChange} />
          <PreviewSwitch title="参数改变时自动渲染" isChecked={live} onChange={onLiveChange} />
        </CollapsibleSection>
      </Box>

      <Flex gap={2} pt={3} flexShrink={0} borderTop="1px solid var(--border-primary)">
        <Flex
          as="button"
          type="button"
          flex={1}
          align="center"
          justify="center"
          gap={2}
          py={2.5}
          bg="var(--color-primary)"
          borderRadius="8px"
          cursor="pointer"
          color="#fff"
          fontSize="13px"
          fontWeight={600}
          onClick={onRender}
          _hover={{ opacity: 0.9 }}
        >
          重新渲染
        </Flex>
        <Flex
          as="button"
          type="button"
          align="center"
          justify="center"
          gap={2}
          px={4}
          py={2.5}
          bg="var(--bg-elevated)"
          border="1px solid var(--border-primary)"
          borderRadius="8px"
          cursor="pointer"
          color="var(--text-primary)"
          fontSize="13px"
          onClick={onExport}
          _hover={{ borderColor: 'var(--color-primary)' }}
        >
          <Icon as={Download} boxSize={4} />
          PNG
        </Flex>
      </Flex>
    </Flex>
  );
}
