import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-drawer-style';

function readMaxHeight(maxHeight: string): {
  value: string;
  fallback: string;
} {
  return {
    value: maxHeight,
    fallback: maxHeight.replace(/dvh$/i, 'vh'),
  };
}

/** 写入顶部或底部抽屉最大高度 CSS 变量。 */
export function createAdaptiveDrawerMaxHeightStyle(
  maxHeight: string | undefined,
): CSSProperties {
  if (!maxHeight) {
    return {};
  }
  const resolved = readMaxHeight(maxHeight);
  return {
    '--antd-ui-adaptive-drawer-max-height-fallback': resolved.fallback,
    '--antd-ui-adaptive-drawer-max-height': resolved.value,
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveDrawerCss = `
.antd-ui-adaptive-drawer-section {
  box-sizing: border-box;
}

/* 提高优先级，盖过 antd 给 section 的 overflow: auto，避免外壳滚动却被 wrapper 裁掉滚动条。 */
.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-section {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-header,
.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-footer {
  flex: none;
}

.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-mask,
.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-header,
.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-footer {
  touch-action: none;
}

/* 左右内边距用 padding，关闭按钮与弹窗一样靠右。antd 抽屉标题栏默认用 paddingLG。 */
.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-header {
  padding-inline: var(--ant-padding, 16px);
}

.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  touch-action: pan-x pan-y;
}

.antd-ui-adaptive-drawer-wrapper-auto {
  display: flex;
  flex-direction: column;
  height: auto !important;
  overflow: hidden;
}

.antd-ui-adaptive-drawer-auto.ant-drawer-section {
  height: auto;
  max-height: inherit;
  min-height: 0;
}

/* 底部滑出：避开底部横条和顶部刘海。先写 constant，旧 iOS 才认。 */
.antd-ui-adaptive-drawer.ant-drawer-bottom .ant-drawer-content-wrapper {
  max-height: calc(100vh - constant(safe-area-inset-top));
  max-height: calc(100vh - env(safe-area-inset-top, 0px));
  max-height: calc(100dvh - env(safe-area-inset-top, 0px));
}

.antd-ui-adaptive-drawer.ant-drawer-bottom .antd-ui-adaptive-drawer-wrapper-max {
  max-height: min(
    var(--antd-ui-adaptive-drawer-max-height-fallback, 100vh),
    calc(100vh - env(safe-area-inset-top, 0px))
  );
  max-height: min(
    var(--antd-ui-adaptive-drawer-max-height, 100dvh),
    calc(100dvh - env(safe-area-inset-top, 0px))
  );
}

.antd-ui-adaptive-drawer.ant-drawer-bottom .antd-ui-adaptive-drawer-section {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  padding-left: constant(safe-area-inset-left);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: constant(safe-area-inset-right);
  padding-right: env(safe-area-inset-right, 0px);
}

/* 顶部滑出：避开刘海和底部横条。 */
.antd-ui-adaptive-drawer.ant-drawer-top .ant-drawer-content-wrapper {
  max-height: calc(100vh - constant(safe-area-inset-bottom));
  max-height: calc(100vh - env(safe-area-inset-bottom, 0px));
  max-height: calc(100dvh - env(safe-area-inset-bottom, 0px));
}

.antd-ui-adaptive-drawer.ant-drawer-top .antd-ui-adaptive-drawer-wrapper-max {
  max-height: min(
    var(--antd-ui-adaptive-drawer-max-height-fallback, 100vh),
    calc(100vh - env(safe-area-inset-bottom, 0px))
  );
  max-height: min(
    var(--antd-ui-adaptive-drawer-max-height, 100dvh),
    calc(100dvh - env(safe-area-inset-bottom, 0px))
  );
}

.antd-ui-adaptive-drawer.ant-drawer-top .antd-ui-adaptive-drawer-section {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top, 0px);
  padding-left: constant(safe-area-inset-left);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: constant(safe-area-inset-right);
  padding-right: env(safe-area-inset-right, 0px);
}

/* 左右滑出：整侧贴边，上下和滑出一侧都留安全区。 */
.antd-ui-adaptive-drawer.ant-drawer-left .ant-drawer-content-wrapper {
  max-width: calc(100vw - constant(safe-area-inset-right));
  max-width: calc(100vw - env(safe-area-inset-right, 0px));
}

.antd-ui-adaptive-drawer.ant-drawer-right .ant-drawer-content-wrapper {
  max-width: calc(100vw - constant(safe-area-inset-left));
  max-width: calc(100vw - env(safe-area-inset-left, 0px));
}

.antd-ui-adaptive-drawer.ant-drawer-left .antd-ui-adaptive-drawer-section,
.antd-ui-adaptive-drawer.ant-drawer-right .antd-ui-adaptive-drawer-section {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.antd-ui-adaptive-drawer.ant-drawer-left .antd-ui-adaptive-drawer-section {
  padding-left: constant(safe-area-inset-left);
  padding-left: env(safe-area-inset-left, 0px);
}

.antd-ui-adaptive-drawer.ant-drawer-right .antd-ui-adaptive-drawer-section {
  padding-right: constant(safe-area-inset-right);
  padding-right: env(safe-area-inset-right, 0px);
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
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
  style.textContent = adaptiveDrawerCss;
}
