import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

const STYLE_ID = 'antd-ui-adaptive-drawer-style';

/** 把当前 antd token 写成抽屉壳使用的 CSS 变量。 */
export function createAdaptiveDrawerTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-drawer-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-drawer-color-text': token.colorText,
    '--antd-ui-adaptive-drawer-color-primary': token.colorPrimary,
    '--antd-ui-adaptive-drawer-color-split': token.colorSplit,
  } as CSSProperties;
}

/** 注入 H5 底部抽屉壳样式。 */
export function ensureAdaptiveDrawerStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = `
.antd-ui-adaptive-drawer,
.antd-ui-adaptive-drawer-toolbar {
  box-sizing: border-box;
}

/* 最高高度含标题栏。默认 70dvh，可由调用方覆盖。 */
.ant-drawer:has(.antd-ui-adaptive-drawer) .ant-drawer-content-wrapper {
  max-height: var(--antd-ui-adaptive-drawer-max-height-fallback, 70vh);
  max-height: var(--antd-ui-adaptive-drawer-max-height, 70dvh);
}

.antd-ui-adaptive-drawer {
  display: flex;
  flex-direction: column;
  max-height: var(--antd-ui-adaptive-drawer-max-height-fallback, 70vh);
  max-height: var(--antd-ui-adaptive-drawer-max-height, 70dvh);
  overflow: hidden;
}

.antd-ui-adaptive-drawer .ant-drawer-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  padding: 0;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  overflow: hidden;
}

.antd-ui-adaptive-drawer-toolbar {
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: var(--antd-ui-adaptive-drawer-color-bg, #fff);
  border-bottom: 1px solid var(--antd-ui-adaptive-drawer-color-split, #f0f0f0);
}

.antd-ui-adaptive-drawer-toolbar button {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
}

.antd-ui-adaptive-drawer-cancel {
  color: var(--antd-ui-adaptive-drawer-color-text, rgba(0, 0, 0, 0.88));
}

.antd-ui-adaptive-drawer-ok {
  color: var(--antd-ui-adaptive-drawer-color-primary, #1677ff);
}

.antd-ui-adaptive-drawer-title {
  flex: 1;
  text-align: center;
  font-weight: 600;
}
`;
}
