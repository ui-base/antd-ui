import type { ScrollViewConfig } from '@antd-ui/config-provider';
import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-scrollview-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 和统一外观写成滚动条使用的 CSS 变量。 */
export function createScrollViewTokenStyle(
  token: GlobalToken,
  appearance?: ScrollViewConfig,
): CSSProperties {
  const thickness =
    appearance?.thickness != null && appearance.thickness > 0 ? appearance.thickness : 8;
  const thumbColor = appearance?.thumbColor ?? token.colorTextQuaternary;
  return {
    '--antd-ui-scrollview-thumb': thumbColor,
    '--antd-ui-scrollview-thumb-hover':
      appearance?.thumbHoverColor ?? appearance?.thumbColor ?? token.colorTextTertiary,
    '--antd-ui-scrollview-thumb-active':
      appearance?.thumbActiveColor ?? appearance?.thumbColor ?? token.colorTextSecondary,
    '--antd-ui-scrollview-thickness': px(thickness),
    '--antd-ui-scrollview-thumb-radius': px(
      appearance?.thumbRadius ?? token.borderRadiusSM,
    ),
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const scrollviewCss = `
.antd-ui-scrollview {
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  max-width: 100%;
  overflow: hidden;
}

.antd-ui-scrollview-viewport {
  box-sizing: border-box;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  scrollbar-width: none;
}

.antd-ui-scrollview-viewport::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.antd-ui-scrollview-native {
  position: static;
  display: block;
  overflow: auto;
}

.antd-ui-scrollview-bar {
  box-sizing: border-box;
  position: absolute;
  z-index: 1;
  opacity: 0;
  pointer-events: none;
  touch-action: none;
}

.antd-ui-scrollview-bar-vertical {
  inset-block: 2px;
  inset-inline-end: 2px;
  width: var(--antd-ui-scrollview-thickness, 8px);
}

.antd-ui-scrollview-bar-horizontal {
  inset-inline: 2px;
  inset-block-end: 2px;
  height: var(--antd-ui-scrollview-thickness, 8px);
}

.antd-ui-scrollview-both > .antd-ui-scrollview-bar-vertical {
  inset-block-end: calc(var(--antd-ui-scrollview-thickness, 8px) + 2px);
}

.antd-ui-scrollview-both > .antd-ui-scrollview-bar-horizontal {
  inset-inline-end: calc(var(--antd-ui-scrollview-thickness, 8px) + 2px);
}

.antd-ui-scrollview-thumb {
  box-sizing: border-box;
  position: absolute;
  border-radius: var(--antd-ui-scrollview-thumb-radius, 4px);
  background: var(--antd-ui-scrollview-thumb, rgba(0, 0, 0, 0.25));
}

.antd-ui-scrollview-bar-vertical .antd-ui-scrollview-thumb {
  inset-block-start: 0;
  inset-inline: 1px;
  width: auto;
}

.antd-ui-scrollview-bar-horizontal .antd-ui-scrollview-thumb {
  inset-inline-start: 0;
  inset-block: 1px;
  height: auto;
}

.antd-ui-scrollview-active > .antd-ui-scrollview-bar-visible,
.antd-ui-scrollview-dragging > .antd-ui-scrollview-bar-visible {
  opacity: 1;
  pointer-events: auto;
}

.antd-ui-scrollview-thumb:hover {
  background: var(--antd-ui-scrollview-thumb-hover, rgba(0, 0, 0, 0.45));
}

.antd-ui-scrollview-dragging .antd-ui-scrollview-thumb {
  background: var(--antd-ui-scrollview-thumb-active, rgba(0, 0, 0, 0.65));
}

@media (hover: hover) {
  .antd-ui-scrollview:hover > .antd-ui-scrollview-bar-visible {
    opacity: 1;
    pointer-events: auto;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .antd-ui-scrollview-bar {
    transition: opacity 0.2s;
  }
}
`;
