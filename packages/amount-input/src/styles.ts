export const STYLE_ID = 'antd-ui-amount-input-style';

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const amountInputCss = `
.antd-ui-amount-input-wrap {
  box-sizing: border-box;
  position: relative;
  width: 100%;
}

.antd-ui-amount-input {
  box-sizing: border-box;
  width: 100%;
}

.antd-ui-amount-input input {
  font-variant-numeric: tabular-nums;
}

.antd-ui-amount-input-clamp-hint,
.antd-ui-amount-input-measure {
  position: absolute;
  top: 50%;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.antd-ui-amount-input-clamp-hint {
  z-index: 1;
  transform: translateY(-50%);
}

.antd-ui-amount-input-measure {
  left: 0;
  visibility: hidden;
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAmountInputStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = amountInputCss;
  document.head.appendChild(style);
}
