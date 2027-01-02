import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-modal-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成弹层使用的 CSS 变量。 */
export function createAdaptiveModalTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-modal-padding': px(token.padding),
    '--antd-ui-adaptive-modal-border-radius': px(token.borderRadiusLG),
    '--antd-ui-adaptive-modal-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-modal-pc-padding-inline': px(
      token.wireframe ? 0 : token.paddingContentHorizontalLG,
    ),
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveModalCss = `
.antd-ui-adaptive-modal {
  box-sizing: border-box;
}

.antd-ui-adaptive-modal-wrapper {
  border-radius: var(--antd-ui-adaptive-modal-border-radius, 8px)
    var(--antd-ui-adaptive-modal-border-radius, 8px) 0 0;
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section {
  display: flex;
  flex-direction: column;
  height: auto;
  max-height: inherit;
  min-height: 0;
  overflow: hidden;
  background: var(--antd-ui-adaptive-modal-color-bg, #fff);
}

.ant-drawer .antd-ui-adaptive-modal.ant-drawer-section .ant-drawer-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: var(--antd-ui-adaptive-modal-padding, 16px);
  /* 抽屉底部已留安全区时，去掉内容自身底边距，避免叠出过大空隙。 */
  padding-bottom: max(
    0px,
    calc(
      var(--antd-ui-adaptive-modal-padding, 16px) - env(safe-area-inset-bottom, 0px)
    )
  );
}

/* 有底栏时，间距放在滚动区外面。滚动过程中内容也不会贴着底栏。 */
.ant-drawer .antd-ui-adaptive-modal-with-footer.ant-drawer-section .ant-drawer-body {
  padding-bottom: 0;
}

.ant-drawer .antd-ui-adaptive-modal-with-footer.ant-drawer-section .ant-drawer-footer {
  margin-top: var(--antd-ui-adaptive-modal-padding, 16px);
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
