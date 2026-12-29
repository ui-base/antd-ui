import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

const STYLE_ID = 'antd-ui-adaptive-select-overlay-style';

/** 把当前 antd token 写成选择确认层使用的 CSS 变量。 */
export function createAdaptiveSelectOverlayTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-select-overlay-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-select-overlay-color-text': token.colorText,
    '--antd-ui-adaptive-select-overlay-color-primary': token.colorPrimary,
    '--antd-ui-adaptive-select-overlay-color-split': token.colorSplit,
  } as CSSProperties;
}

/** 注入 H5 选择确认层样式。 */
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
  style.textContent = `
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
  justify-content: space-between;
  gap: 12px;
  min-height: 56px;
  padding: 0 16px;
  background: var(--antd-ui-adaptive-select-overlay-color-bg, #fff);
  border-bottom: 1px solid var(--antd-ui-adaptive-select-overlay-color-split, #f0f0f0);
}

.antd-ui-adaptive-select-overlay-toolbar button {
  align-self: stretch;
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
}

.antd-ui-adaptive-select-overlay-cancel {
  color: var(--antd-ui-adaptive-select-overlay-color-text, rgba(0, 0, 0, 0.88));
}

.antd-ui-adaptive-select-overlay-ok {
  color: var(--antd-ui-adaptive-select-overlay-color-primary, #1677ff);
}

.antd-ui-adaptive-select-overlay-title {
  flex: 1;
  text-align: center;
  font-weight: 600;
}
`;
}
