import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

const STYLE_ID = 'antd-ui-copy-icon-style';

/** 把当前 antd token 写成复制图标使用的 CSS 变量。 */
export function createCopyIconTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-copy-icon-color': token.colorIcon,
    '--antd-ui-copy-icon-color-hover': token.colorText,
    '--antd-ui-copy-icon-color-success': token.colorSuccess,
    '--antd-ui-copy-icon-color-disabled': token.colorTextDisabled,
  } as CSSProperties;
}

/** 注入复制图标样式。 */
export function ensureCopyIconStyles(): void {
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
.antd-ui-copy-icon {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  position: relative;
  vertical-align: middle;
  color: var(--antd-ui-copy-icon-color, rgba(0, 0, 0, 0.45));
}

.antd-ui-copy-icon-btn {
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

html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn {
  color: var(--antd-ui-copy-icon-color, rgba(0, 0, 0, 0.45));
}

html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn:hover,
html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn:focus-visible,
html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn:active {
  color: var(--antd-ui-copy-icon-color-hover, rgba(0, 0, 0, 0.88));
}

html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn-copied,
html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn-copied:hover,
html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn-copied:focus-visible,
html .antd-ui-copy-icon.antd-ui-copy-icon .antd-ui-copy-icon-btn-copied:active {
  color: var(--antd-ui-copy-icon-color-success, #52c41a);
}

.antd-ui-copy-icon-trigger {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}

.antd-ui-copy-icon-host {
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

.antd-ui-copy-icon-disabled .antd-ui-copy-icon-trigger,
.antd-ui-copy-icon-disabled .antd-ui-copy-icon-btn {
  cursor: not-allowed;
}

html .antd-ui-copy-icon.antd-ui-copy-icon-disabled .antd-ui-copy-icon-btn,
html .antd-ui-copy-icon.antd-ui-copy-icon-disabled .antd-ui-copy-icon-btn:hover,
html .antd-ui-copy-icon.antd-ui-copy-icon-disabled .antd-ui-copy-icon-btn:focus-visible,
html .antd-ui-copy-icon.antd-ui-copy-icon-disabled .antd-ui-copy-icon-btn:active {
  color: var(--antd-ui-copy-icon-color-disabled, rgba(0, 0, 0, 0.25));
  opacity: 1;
}

@media (hover: none) {
  html
    .antd-ui-copy-icon.antd-ui-copy-icon:not(.antd-ui-copy-icon-disabled)
    .antd-ui-copy-icon-btn:hover {
    color: var(--antd-ui-copy-icon-color, rgba(0, 0, 0, 0.45));
  }

  html
    .antd-ui-copy-icon.antd-ui-copy-icon:not(.antd-ui-copy-icon-disabled)
    .antd-ui-copy-icon-btn:active {
    color: var(--antd-ui-copy-icon-color-hover, rgba(0, 0, 0, 0.88));
  }
}
`;
}
