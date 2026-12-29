import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

const STYLE_ID = 'antd-ui-adaptive-select-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成选择器抽屉使用的 CSS 变量。 */
export function createAdaptiveSelectTokenStyle(token: GlobalToken): CSSProperties {
  // H5 抽屉按触控行高排，比 PC Select 的 controlHeight 更松。
  const optionHeight = token.controlHeight + token.paddingSM;
  const optionPadding = `${(optionHeight - token.fontSize * token.lineHeight) / 2}px ${token.controlPaddingHorizontal}px`;

  return {
    '--antd-ui-adaptive-select-color-bg': token.colorBgElevated,
    '--antd-ui-adaptive-select-color-text': token.colorText,
    '--antd-ui-adaptive-select-color-primary': token.colorPrimary,
    '--antd-ui-adaptive-select-color-split': token.colorSplit,
    '--antd-ui-adaptive-select-color-disabled': token.colorTextDisabled,
    '--antd-ui-adaptive-select-option-selected-bg': token.controlItemBgActive,
    '--antd-ui-adaptive-select-option-active-bg': token.controlItemBgHover,
    '--antd-ui-adaptive-select-option-selected-hover-bg': token.controlItemBgActiveHover,
    '--antd-ui-adaptive-select-option-height': px(optionHeight),
    '--antd-ui-adaptive-select-option-padding': optionPadding,
    '--antd-ui-adaptive-select-option-font-size': px(token.fontSize),
    '--antd-ui-adaptive-select-option-line-height': String(token.lineHeight),
    '--antd-ui-adaptive-select-font-weight-strong': String(token.fontWeightStrong),
    '--antd-ui-adaptive-select-border-radius-sm': px(token.borderRadiusSM),
    '--antd-ui-adaptive-select-padding-xxs': px(token.paddingXXS),
  } as CSSProperties;
}

/** 注入 H5 选择器列表样式。 */
export function ensureAdaptiveSelectStyles(): void {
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
.antd-ui-adaptive-select-search,
.antd-ui-adaptive-select-empty,
.antd-ui-adaptive-select-list-item {
  box-sizing: border-box;
}

.antd-ui-adaptive-select-search {
  position: relative;
  z-index: 1;
  flex: none;
  padding: 12px 16px 0;
  background: var(--antd-ui-adaptive-select-color-bg, #fff);
}

.antd-ui-adaptive-select-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  padding: 16px;
  text-align: center;
  color: var(--antd-ui-adaptive-select-color-disabled, rgba(0, 0, 0, 0.25));
}

/* 列表滚动容器使用 content-box，滚动项裁剪在列表区域内。 */
.antd-ui-adaptive-select-list {
  box-sizing: content-box;
  position: relative;
  z-index: 0;
  flex: 1 1 auto;
  min-height: 0;
  max-height: 50vh;
  max-height: 50dvh;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--antd-ui-adaptive-select-padding-xxs, 4px);
  /* 抽屉底部已留安全区时，去掉列表自身底边距，避免叠出过大空隙。 */
  padding-bottom: max(
    0px,
    calc(
      var(--antd-ui-adaptive-select-padding-xxs, 4px) - env(safe-area-inset-bottom, 0px)
    )
  );
  background: var(--antd-ui-adaptive-select-color-bg, #fff);
}

.antd-ui-adaptive-select-list-item {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--antd-ui-adaptive-select-option-height, 44px);
  border: 0;
  border-radius: var(--antd-ui-adaptive-select-border-radius-sm, 4px);
  background: none;
  padding: var(--antd-ui-adaptive-select-option-padding, 11px 12px);
  font: inherit;
  font-size: var(--antd-ui-adaptive-select-option-font-size, 14px);
  font-weight: 400;
  line-height: var(--antd-ui-adaptive-select-option-line-height, 1.5714285714285714);
  text-align: left;
  color: var(--antd-ui-adaptive-select-color-text, rgba(0, 0, 0, 0.88));
  cursor: pointer;
}

.antd-ui-adaptive-select-list-item-content {
  flex: auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.antd-ui-adaptive-select-list-item-state {
  flex: none;
  display: flex;
  align-items: center;
  margin-inline-start: 8px;
  color: var(--antd-ui-adaptive-select-color-primary, #1677ff);
}

.antd-ui-adaptive-select-list-item.is-active:not(.is-disabled) {
  font-weight: var(--antd-ui-adaptive-select-font-weight-strong, 600);
  background: var(--antd-ui-adaptive-select-option-selected-bg, #e6f4ff);
}

.antd-ui-adaptive-select-list-item:active:not(.is-disabled) {
  background: var(--antd-ui-adaptive-select-option-active-bg, rgba(0, 0, 0, 0.04));
}

.antd-ui-adaptive-select-list-item.is-active:active:not(.is-disabled) {
  background: var(
    --antd-ui-adaptive-select-option-selected-hover-bg,
    #bae0ff
  );
}

.antd-ui-adaptive-select-list-item.is-disabled {
  color: var(--antd-ui-adaptive-select-color-disabled, rgba(0, 0, 0, 0.25));
  cursor: not-allowed;
}
`;
}
