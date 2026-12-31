import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-date-picker-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成 H5 日期时间面板使用的 CSS 变量。 */
export function createAdaptiveDatePickerTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-date-picker-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-date-picker-color-text': token.colorText,
    '--antd-ui-adaptive-date-picker-color-text-secondary': token.colorTextSecondary,
    '--antd-ui-adaptive-date-picker-color-text-disabled': token.colorTextDisabled,
    '--antd-ui-adaptive-date-picker-color-primary': token.colorPrimary,
    '--antd-ui-adaptive-date-picker-color-split': token.colorSplit,
    '--antd-ui-adaptive-date-picker-cell-hover-bg': token.controlItemBgHover,
    '--antd-ui-adaptive-date-picker-cell-active-bg': token.controlItemBgActive,
    '--antd-ui-adaptive-date-picker-cell-range-bg': token.controlItemBgActive,
    '--antd-ui-adaptive-date-picker-border-radius': px(token.borderRadius),
    '--antd-ui-adaptive-date-picker-font-size': px(token.fontSize),
    '--antd-ui-adaptive-date-picker-font-weight-strong': String(token.fontWeightStrong),
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveDatePickerCss = `
.antd-ui-adaptive-date-picker-panel {
  box-sizing: border-box;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--antd-ui-adaptive-date-picker-color-bg, #fff);
  color: var(--antd-ui-adaptive-date-picker-color-text, rgba(0, 0, 0, 0.88));
  font-size: var(--antd-ui-adaptive-date-picker-font-size, 14px);
}

.antd-ui-adaptive-date-picker-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}

.antd-ui-adaptive-date-picker-month,
.antd-ui-adaptive-date-picker-mode,
.antd-ui-adaptive-date-picker-time {
  width: 100%;
}

.antd-ui-adaptive-date-picker-header {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
}

.antd-ui-adaptive-date-picker-header-title {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.antd-ui-adaptive-date-picker-header-title span {
  padding: 8px;
  font-weight: var(--antd-ui-adaptive-date-picker-font-weight-strong, 600);
}

.antd-ui-adaptive-date-picker-nav,
.antd-ui-adaptive-date-picker-header-title button,
.antd-ui-adaptive-date-picker-footer button {
  border: 0;
  background: none;
  padding: 8px;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.antd-ui-adaptive-date-picker-header-title button {
  font-weight: var(--antd-ui-adaptive-date-picker-font-weight-strong, 600);
}

.antd-ui-adaptive-date-picker-weekdays,
.antd-ui-adaptive-date-picker-days,
.antd-ui-adaptive-date-picker-grid {
  display: grid;
  width: 100%;
}

.antd-ui-adaptive-date-picker-weekdays,
.antd-ui-adaptive-date-picker-days {
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.antd-ui-adaptive-date-picker-grid.is-month,
.antd-ui-adaptive-date-picker-grid.is-year {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.antd-ui-adaptive-date-picker-grid.is-quarter {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.antd-ui-adaptive-date-picker-weekdays span {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  color: var(--antd-ui-adaptive-date-picker-color-text-secondary, rgba(0, 0, 0, 0.65));
}

.antd-ui-adaptive-date-picker-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.antd-ui-adaptive-date-picker-cell-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  min-height: 36px;
  padding: 0 8px;
  border-radius: var(--antd-ui-adaptive-date-picker-border-radius, 6px);
}

.antd-ui-adaptive-date-picker-cell.is-out {
  color: var(--antd-ui-adaptive-date-picker-color-text-disabled, rgba(0, 0, 0, 0.25));
}

.antd-ui-adaptive-date-picker-cell.is-today .antd-ui-adaptive-date-picker-cell-inner {
  box-shadow: inset 0 0 0 1px var(--antd-ui-adaptive-date-picker-color-primary, #1677ff);
}

.antd-ui-adaptive-date-picker-cell.is-in-range {
  background: var(--antd-ui-adaptive-date-picker-cell-range-bg, #e6f4ff);
}

.antd-ui-adaptive-date-picker-cell.is-selected .antd-ui-adaptive-date-picker-cell-inner,
.antd-ui-adaptive-date-picker-cell.is-range-edge .antd-ui-adaptive-date-picker-cell-inner {
  background: var(--antd-ui-adaptive-date-picker-color-primary, #1677ff);
  color: #fff;
}

.antd-ui-adaptive-date-picker-cell:active:not(:disabled) .antd-ui-adaptive-date-picker-cell-inner {
  background: var(--antd-ui-adaptive-date-picker-cell-hover-bg, rgba(0, 0, 0, 0.04));
}

.antd-ui-adaptive-date-picker-cell.is-selected:active .antd-ui-adaptive-date-picker-cell-inner,
.antd-ui-adaptive-date-picker-cell.is-range-edge:active .antd-ui-adaptive-date-picker-cell-inner {
  background: var(--antd-ui-adaptive-date-picker-color-primary, #1677ff);
}

.antd-ui-adaptive-date-picker-cell:disabled {
  color: var(--antd-ui-adaptive-date-picker-color-text-disabled, rgba(0, 0, 0, 0.25));
  cursor: not-allowed;
}

.antd-ui-adaptive-date-picker-time {
  display: flex;
  width: 100%;
  border-top: 1px solid var(--antd-ui-adaptive-date-picker-color-split, #f0f0f0);
}

.antd-ui-adaptive-date-picker-time-column {
  flex: 1;
  min-width: 0;
  max-height: 224px;
  overflow: auto;
  overscroll-behavior: contain;
  border-inline-end: 1px solid var(--antd-ui-adaptive-date-picker-color-split, #f0f0f0);
}

.antd-ui-adaptive-date-picker-time-column:last-child {
  border-inline-end: 0;
}

.antd-ui-adaptive-date-picker-time-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 44px;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.antd-ui-adaptive-date-picker-time-cell.is-selected {
  font-weight: var(--antd-ui-adaptive-date-picker-font-weight-strong, 600);
  background: var(--antd-ui-adaptive-date-picker-cell-active-bg, #e6f4ff);
}

.antd-ui-adaptive-date-picker-time-cell:disabled {
  color: var(--antd-ui-adaptive-date-picker-color-text-disabled, rgba(0, 0, 0, 0.25));
  cursor: not-allowed;
}

.antd-ui-adaptive-date-picker-range-label {
  padding: 12px 16px;
  color: var(--antd-ui-adaptive-date-picker-color-text-secondary, rgba(0, 0, 0, 0.65));
}

.antd-ui-adaptive-date-picker-footer {
  flex: none;
  display: flex;
  justify-content: center;
  padding: 8px 12px;
  /* 抽屉底部已留安全区时，去掉底栏自身底边距，避免叠出过大空隙。 */
  padding-bottom: max(0px, calc(8px - env(safe-area-inset-bottom, 0px)));
  border-top: 1px solid var(--antd-ui-adaptive-date-picker-color-split, #f0f0f0);
}

.antd-ui-adaptive-date-picker-footer button {
  color: var(--antd-ui-adaptive-date-picker-color-primary, #1677ff);
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptiveDatePickerStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptiveDatePickerCss;
}
