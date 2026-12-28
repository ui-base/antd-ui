const STYLE_ID = 'antd-ui-adaptive-tooltip-style';

/** 注入长按与按下触发节点样式，避免 H5 选中文字或弹出系统菜单。 */
export function ensureAdaptiveTooltipStyles(): void {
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
.antd-ui-adaptive-tooltip-longpress {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}
`;
}
