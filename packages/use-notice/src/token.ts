import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成反馈组件使用的 CSS 变量。 */
export function createNoticeTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-notice-color-bg': token.colorBgElevated,
    '--antd-ui-notice-color-text': token.colorText,
    '--antd-ui-notice-color-text-secondary': token.colorTextSecondary,
    '--antd-ui-notice-color-split': token.colorSplit,
    '--antd-ui-notice-color-fill': token.colorFillSecondary,
    '--antd-ui-notice-color-info': token.colorInfo,
    '--antd-ui-notice-color-success': token.colorSuccess,
    '--antd-ui-notice-color-warning': token.colorWarning,
    '--antd-ui-notice-color-error': token.colorError,
    '--antd-ui-notice-toast-bg': token.colorBgSpotlight,
    '--antd-ui-notice-toast-color': token.colorTextLightSolid,
    '--antd-ui-notice-border-radius': px(token.borderRadiusLG),
    '--antd-ui-notice-font-family': token.fontFamily,
    '--antd-ui-notice-font-size': px(token.fontSize),
    '--antd-ui-notice-font-size-lg': px(token.fontSizeLG),
    '--antd-ui-notice-font-weight-strong': String(token.fontWeightStrong),
    '--antd-ui-notice-line-height': String(token.lineHeight),
    '--antd-ui-notice-control-height': px(token.controlHeightLG),
    '--antd-ui-notice-padding': px(token.padding),
    '--antd-ui-notice-padding-md': px(token.paddingMD),
    '--antd-ui-notice-padding-sm': px(token.paddingSM),
    '--antd-ui-notice-margin-xs': px(token.marginXS),
    '--antd-ui-notice-box-shadow': token.boxShadowSecondary,
  } as CSSProperties;
}

/** 把 token CSS 变量写到指定节点，供脱离 React 树的 Toast 使用。 */
export function applyNoticeTokenStyle(element: HTMLElement, style: CSSProperties): void {
  for (const [key, value] of Object.entries(style)) {
    if (value == null) {
      continue;
    }
    element.style.setProperty(key, String(value));
  }
}
