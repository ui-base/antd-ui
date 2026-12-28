import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

const STYLE_ID = 'antd-ui-quantity-input-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成数量输入使用的 CSS 变量。 */
export function createQuantityInputTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-quantity-input-width': '128px',
    '--antd-ui-quantity-input-width-mobile': '152px',
    '--antd-ui-quantity-input-control-height': px(token.controlHeight),
    '--antd-ui-quantity-input-control-height-lg': px(token.controlHeightLG),
    '--antd-ui-quantity-input-color-text': token.colorText,
    '--antd-ui-quantity-input-color-border': token.colorBorder,
  } as CSSProperties;
}

/** 注入数量输入样式。 */
export function ensureQuantityInputStyles(): void {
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
.antd-ui-quantity-input {
  box-sizing: border-box;
  display: inline-flex;
  width: var(--antd-ui-quantity-input-width, 128px);
  vertical-align: middle;
}

.antd-ui-quantity-input-mobile {
  width: var(--antd-ui-quantity-input-width-mobile, 152px);
}

.antd-ui-quantity-input .ant-input-number {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
}

.antd-ui-quantity-input .ant-input-number-input {
  text-align: center;
}

.antd-ui-quantity-input .ant-btn {
  padding-inline: 0;
  width: var(--antd-ui-quantity-input-control-height, 32px);
}

.antd-ui-quantity-input-mobile .ant-btn {
  width: var(--antd-ui-quantity-input-control-height-lg, 40px);
}

@media (hover: none) {
  .antd-ui-quantity-input .ant-btn:not(:disabled):hover {
    color: var(--antd-ui-quantity-input-color-text, rgba(0, 0, 0, 0.88));
    border-color: var(--antd-ui-quantity-input-color-border, #d9d9d9);
  }

  .antd-ui-quantity-input .ant-btn:not(:disabled):active {
    color: var(--antd-ui-quantity-input-color-text, rgba(0, 0, 0, 0.88));
  }
}
`;
}
