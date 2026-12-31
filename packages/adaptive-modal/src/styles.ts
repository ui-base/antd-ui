import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-modal-style';

function px(value: number): string {
  return `${value}px`;
}

function readMaxHeight(maxHeight: string | undefined): {
  value: string;
  fallback: string;
} {
  const value = maxHeight ?? '85dvh';
  return {
    value,
    fallback: value.replace(/dvh$/i, 'vh'),
  };
}

/** 把当前 antd token 写成弹层使用的 CSS 变量。H5 内边距与 AdaptiveSelectOverlay 标题栏对齐。 */
export function createAdaptiveModalTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-modal-padding': px(token.padding),
    '--antd-ui-adaptive-modal-padding-sm': px(token.paddingSM),
    '--antd-ui-adaptive-modal-border-radius': px(token.borderRadiusLG),
    '--antd-ui-adaptive-modal-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-modal-pc-padding-inline': px(
      token.wireframe ? 0 : token.paddingContentHorizontalLG,
    ),
  } as CSSProperties;
}

/** 写入 H5 抽屉最大高度 CSS 变量。 */
export function createAdaptiveModalMaxHeightStyle(
  maxHeight: string | undefined,
): CSSProperties {
  const resolved = readMaxHeight(maxHeight);
  return {
    '--antd-ui-adaptive-modal-max-height-fallback': resolved.fallback,
    '--antd-ui-adaptive-modal-max-height': resolved.value,
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveModalCss = `
.antd-ui-adaptive-modal {
  box-sizing: border-box;
}

/* className 落在 drawer section 上，内容超高时只滚动 body。 */
.ant-drawer:has(.antd-ui-adaptive-modal) .ant-drawer-content-wrapper {
  display: flex;
  flex-direction: column;
  height: auto !important;
  max-height: min(
    var(--antd-ui-adaptive-modal-max-height-fallback, 85vh),
    calc(100vh - env(safe-area-inset-top, 0px))
  );
  max-height: min(
    var(--antd-ui-adaptive-modal-max-height, 85dvh),
    calc(100dvh - env(safe-area-inset-top, 0px))
  );
  overflow: hidden;
  border-radius: var(--antd-ui-adaptive-modal-border-radius, 8px)
    var(--antd-ui-adaptive-modal-border-radius, 8px) 0 0;
}

.antd-ui-adaptive-modal.ant-drawer-section {
  display: flex;
  flex-direction: column;
  height: auto;
  max-height: inherit;
  min-height: 0;
  overflow: hidden;
  background: var(--antd-ui-adaptive-modal-color-bg, #fff);
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-header,
.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-footer {
  flex: none;
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-header {
  display: flex;
  align-items: center;
  padding: var(--antd-ui-adaptive-modal-padding-sm, 12px)
    var(--antd-ui-adaptive-modal-padding, 16px);
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-header-title {
  flex: 1;
  min-width: 0;
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-title {
  text-align: start;
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: var(--antd-ui-adaptive-modal-padding, 16px);
  /* 有安全区时不再叠加内容内边距，避免底部显得太空。 */
  padding-bottom: max(
    var(--antd-ui-adaptive-modal-padding, 16px),
    env(safe-area-inset-bottom, 0px)
  );
}

/* 有底栏时，底部间距交给 footer 的 margin-top，滚动过程中内容和按钮也不会贴在一起。 */
.ant-drawer
  .antd-ui-adaptive-modal.ant-drawer-section:has(.ant-drawer-footer)
  .ant-drawer-body {
  padding-bottom: 0;
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-footer {
  margin-top: var(--antd-ui-adaptive-modal-padding, 16px);
  padding: 0 var(--antd-ui-adaptive-modal-padding, 16px)
    max(
      var(--antd-ui-adaptive-modal-padding, 16px),
      env(safe-area-inset-bottom, 0px)
    );
  border-top: none;
}

/* PC 弹窗限制高度，标题和底栏留在原位。默认 top 为 100px。 */
.ant-modal.antd-ui-adaptive-modal {
  max-height: calc(100vh - 124px);
  max-height: calc(100dvh - 124px);
  padding-bottom: 0;
}

.ant-modal.antd-ui-adaptive-modal .ant-modal-container {
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 124px);
  max-height: calc(100dvh - 124px);
  overflow: hidden;
  /* 左右内边距改到标题、内容和底栏，滚动条才能贴着弹窗边缘。 */
  padding-inline: 0;
}

.ant-modal-centered .ant-modal.antd-ui-adaptive-modal,
.ant-modal-centered .ant-modal.antd-ui-adaptive-modal .ant-modal-container {
  max-height: calc(100vh - 48px);
  max-height: calc(100dvh - 48px);
}

.ant-modal.antd-ui-adaptive-modal .ant-modal-header,
.ant-modal.antd-ui-adaptive-modal .ant-modal-footer {
  flex: none;
  padding-inline: var(--antd-ui-adaptive-modal-pc-padding-inline, 24px);
}

.ant-modal.antd-ui-adaptive-modal .ant-modal-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding-inline: var(--antd-ui-adaptive-modal-pc-padding-inline, 24px);
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptiveModalStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptiveModalCss;
}
