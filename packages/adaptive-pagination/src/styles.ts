import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-pagination-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成分页条使用的 CSS 变量。 */
export function createAdaptivePaginationTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-pagination-color': token.colorText,
    '--antd-ui-adaptive-pagination-color-secondary': token.colorTextSecondary,
    '--antd-ui-adaptive-pagination-color-disabled': token.colorTextDisabled,
    '--antd-ui-adaptive-pagination-pager-gap': px(token.marginSM),
    '--antd-ui-adaptive-pagination-control-height': px(token.controlHeight),
    '--antd-ui-adaptive-pagination-border': token.colorBorder,
    '--antd-ui-adaptive-pagination-border-hover': token.colorPrimary,
    '--antd-ui-adaptive-pagination-border-focus': token.colorPrimaryHover,
    '--antd-ui-adaptive-pagination-radius': px(token.borderRadius),
    '--antd-ui-adaptive-pagination-input-bg': token.colorBgContainer,
    '--antd-ui-adaptive-pagination-input-bg-disabled': token.colorBgContainerDisabled,
    '--antd-ui-adaptive-pagination-outline': token.controlOutline,
    '--antd-ui-adaptive-pagination-line-width': px(token.lineWidth),
    '--antd-ui-adaptive-pagination-outline-width': px(token.controlOutlineWidth),
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptivePaginationCss = `
.antd-ui-adaptive-pagination {
  color: var(--antd-ui-adaptive-pagination-color, rgba(0, 0, 0, 0.88));
}

.antd-ui-adaptive-pagination-mobile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--antd-ui-adaptive-pagination-pager-gap, 12px);
  width: 100%;
}

.antd-ui-adaptive-pagination-mobile-start {
  justify-content: flex-start;
}

.antd-ui-adaptive-pagination-mobile-center {
  justify-content: center;
}

.antd-ui-adaptive-pagination-mobile-end {
  justify-content: flex-end;
}

.antd-ui-adaptive-pagination-mobile-pager {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--antd-ui-adaptive-pagination-pager-gap, 12px);
}

.antd-ui-adaptive-pagination-mobile-total:empty,
.antd-ui-adaptive-pagination-mobile-size:empty {
  display: none;
}

.antd-ui-adaptive-pagination-mobile-page {
  min-width: 3.5em;
  padding-inline: 4px;
  text-align: center;
  color: var(--antd-ui-adaptive-pagination-color, rgba(0, 0, 0, 0.88));
}

.antd-ui-adaptive-pagination-mobile-page input {
  box-sizing: border-box;
  width: 3.5em;
  height: var(--antd-ui-adaptive-pagination-control-height, 32px);
  margin: 0;
  padding: 0 4px;
  text-align: center;
  font: inherit;
  color: inherit;
  background-color: var(--antd-ui-adaptive-pagination-input-bg, #ffffff);
  border: var(--antd-ui-adaptive-pagination-line-width, 1px) solid
    var(--antd-ui-adaptive-pagination-border, #d9d9d9);
  border-radius: var(--antd-ui-adaptive-pagination-radius, 6px);
  outline: none;
}

.antd-ui-adaptive-pagination-mobile-page input:hover {
  border-color: var(--antd-ui-adaptive-pagination-border-hover, #1677ff);
}

.antd-ui-adaptive-pagination-mobile-page input:focus {
  border-color: var(--antd-ui-adaptive-pagination-border-focus, #4096ff);
  box-shadow: 0 0 0 var(--antd-ui-adaptive-pagination-outline-width, 2px)
    var(--antd-ui-adaptive-pagination-outline, rgba(5, 145, 255, 0.1));
}

.antd-ui-adaptive-pagination-mobile-page input:disabled {
  color: var(--antd-ui-adaptive-pagination-color-disabled, rgba(0, 0, 0, 0.25));
  background-color: var(--antd-ui-adaptive-pagination-input-bg-disabled, rgba(0, 0, 0, 0.04));
  border-color: var(--antd-ui-adaptive-pagination-border, #d9d9d9);
  cursor: not-allowed;
}

.antd-ui-adaptive-pagination-mobile-slash {
  margin-inline: 4px;
}

.antd-ui-adaptive-pagination-mobile-total,
.antd-ui-adaptive-pagination-mobile-size {
  color: var(--antd-ui-adaptive-pagination-color-secondary, rgba(0, 0, 0, 0.65));
}

.antd-ui-adaptive-pagination-mobile-btn {
  display: inline-flex;
}

.antd-ui-adaptive-pagination-mobile-btn .ant-btn {
  width: var(--antd-ui-adaptive-pagination-control-height, 32px);
  min-width: var(--antd-ui-adaptive-pagination-control-height, 32px);
  height: var(--antd-ui-adaptive-pagination-control-height, 32px);
  min-height: var(--antd-ui-adaptive-pagination-control-height, 32px);
  padding-inline: 0;
}

.antd-ui-adaptive-pagination-mobile .antd-ui-adaptive-pagination-mobile-size .ant-select {
  min-width: 96px;
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptivePaginationStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptivePaginationCss;
}
