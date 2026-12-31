import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-select-overlay-style';

/** 把当前 antd token 写成选择确认层使用的 CSS 变量。 */
export function createAdaptiveSelectOverlayTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-select-overlay-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-select-overlay-color-text': token.colorText,
    '--antd-ui-adaptive-select-overlay-color-primary': token.colorPrimary,
    '--antd-ui-adaptive-select-overlay-color-split': token.colorSplit,
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveSelectOverlayCss = `
.antd-ui-adaptive-select-overlay,
.antd-ui-adaptive-select-overlay-toolbar {
  box-sizing: border-box;
}

/* 最高高度含标题栏。默认 70dvh，可由调用方覆盖。同时避开顶部安全区，避免顶到刘海。 */
.ant-drawer:has(.antd-ui-adaptive-select-overlay) .ant-drawer-content-wrapper {
  max-height: min(
    var(--antd-ui-adaptive-select-overlay-max-height-fallback, 70vh),
    calc(100vh - env(safe-area-inset-top, 0px))
  );
  max-height: min(
    var(--antd-ui-adaptive-select-overlay-max-height, 70dvh),
    calc(100dvh - env(safe-area-inset-top, 0px))
  );
}

.antd-ui-adaptive-select-overlay {
  display: flex;
  flex-direction: column;
  max-height: min(
    var(--antd-ui-adaptive-select-overlay-max-height-fallback, 70vh),
    calc(100vh - env(safe-area-inset-top, 0px))
  );
  max-height: min(
    var(--antd-ui-adaptive-select-overlay-max-height, 70dvh),
    calc(100dvh - env(safe-area-inset-top, 0px))
  );
  overflow: hidden;
}

.antd-ui-adaptive-select-overlay .ant-drawer-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  padding: 0;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  overflow: hidden;
}

.antd-ui-adaptive-select-overlay-toolbar {
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  align-items: center;
  min-height: 56px;
  padding: 0 16px;
  background: var(--antd-ui-adaptive-select-overlay-color-bg, #fff);
  border-bottom: 1px solid var(--antd-ui-adaptive-select-overlay-color-split, #f0f0f0);
}

/* 左右两侧等宽，标题相对整栏居中，不受取消 / 确定文字长短影响。 */
.antd-ui-adaptive-select-overlay-side {
  flex: 1 0 auto;
  display: flex;
  align-items: stretch;
  align-self: stretch;
  min-width: max-content;
}

.antd-ui-adaptive-select-overlay-side-start {
  justify-content: flex-start;
}

.antd-ui-adaptive-select-overlay-side-end {
  justify-content: flex-end;
}

.antd-ui-adaptive-select-overlay-toolbar button,
.antd-ui-adaptive-select-overlay-balance {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  white-space: nowrap;
}

.antd-ui-adaptive-select-overlay-toolbar button {
  align-self: stretch;
  cursor: pointer;
}

.antd-ui-adaptive-select-overlay-balance {
  visibility: hidden;
  pointer-events: none;
  user-select: none;
}

.antd-ui-adaptive-select-overlay-cancel {
  color: var(--antd-ui-adaptive-select-overlay-color-text, rgba(0, 0, 0, 0.88));
}

.antd-ui-adaptive-select-overlay-ok {
  color: var(--antd-ui-adaptive-select-overlay-color-primary, #1677ff);
}

.antd-ui-adaptive-select-overlay-title {
  flex: 0 1 auto;
  min-width: 0;
  text-align: center;
  font-weight: 600;
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptiveSelectOverlayStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptiveSelectOverlayCss;
}
