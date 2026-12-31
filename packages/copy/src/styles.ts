import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-copy-style';

/** 把当前 antd token 写成复制图标使用的 CSS 变量。 */
export function createCopyTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-copy-color': token.colorIcon,
    '--antd-ui-copy-color-hover': token.colorText,
    '--antd-ui-copy-color-success': token.colorSuccess,
    '--antd-ui-copy-color-disabled': token.colorTextDisabled,
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const copyCss = `
.antd-ui-copy {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  position: relative;
  vertical-align: middle;
  color: var(--antd-ui-copy-color, rgba(0, 0, 0, 0.45));
}

.antd-ui-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: inherit;
  line-height: 1;
  cursor: pointer;
}

html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn {
  color: var(--antd-ui-copy-color, rgba(0, 0, 0, 0.45));
}

html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn:hover,
html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn:focus-visible,
html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn:active {
  color: var(--antd-ui-copy-color-hover, rgba(0, 0, 0, 0.88));
}

html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn-copied,
html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn-copied:hover,
html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn-copied:focus-visible,
html .antd-ui-copy.antd-ui-copy .antd-ui-copy-btn-copied:active {
  color: var(--antd-ui-copy-color-success, #52c41a);
}

.antd-ui-copy-trigger {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}

.antd-ui-copy-host {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.antd-ui-copy-disabled .antd-ui-copy-trigger,
.antd-ui-copy-disabled .antd-ui-copy-btn {
  cursor: not-allowed;
}

html .antd-ui-copy.antd-ui-copy-disabled .antd-ui-copy-btn,
html .antd-ui-copy.antd-ui-copy-disabled .antd-ui-copy-btn:hover,
html .antd-ui-copy.antd-ui-copy-disabled .antd-ui-copy-btn:focus-visible,
html .antd-ui-copy.antd-ui-copy-disabled .antd-ui-copy-btn:active {
  color: var(--antd-ui-copy-color-disabled, rgba(0, 0, 0, 0.25));
  opacity: 1;
}

@media (hover: none) {
  html
    .antd-ui-copy.antd-ui-copy:not(.antd-ui-copy-disabled)
    .antd-ui-copy-btn:hover {
    color: var(--antd-ui-copy-color, rgba(0, 0, 0, 0.45));
  }

  html
    .antd-ui-copy.antd-ui-copy:not(.antd-ui-copy-disabled)
    .antd-ui-copy-btn:active {
    color: var(--antd-ui-copy-color-hover, rgba(0, 0, 0, 0.88));
  }
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureCopyStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = copyCss;
}
