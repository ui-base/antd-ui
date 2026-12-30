import { Keyframes, useStyleRegister } from '@ant-design/cssinjs';
import type { CSSObject } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { useContext } from 'react';

const info = {
  theme: {} as Parameters<typeof useStyleRegister>[0]['theme'],
  token: {},
  // 用户通过 StyleProvider 开启 layer 时，与 antd 样式进入同一层。
  layer: { name: 'antd' },
  path: ['antd-ui-verification-code'],
};

const blink = new Keyframes('antd-ui-verification-code-blink', {
  '50%': { opacity: 0 },
});

const cell = '.antd-ui-verification-code-cell';
const v = (name: string) => `var(--antd-ui-verification-code-${name})`;

const styles: CSSObject = {
  '.antd-ui-verification-code': {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  '.antd-ui-verification-code-separate': {
    gap: 'var(--antd-ui-verification-code-gap, 8px)',
  },
  '.antd-ui-verification-code-otp': {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: v('gap'),
  },
  '.antd-ui-verification-code-cells': {
    position: 'relative',
    display: 'inline-flex',
    maxWidth: '100%',
    gap: v('cell-gap'),
    // 验证码在 RTL 语言里同样从左到右排列。
    direction: 'ltr',
  },
  [cell]: {
    position: 'relative',
    boxSizing: 'border-box',
    display: 'flex',
    flex: `0 1 ${v('cell-size')}`,
    alignItems: 'center',
    justifyContent: 'center',
    width: v('cell-size'),
    minWidth: 0,
    aspectRatio: '1',
    color: v('cell-color'),
    fontFamily: v('cell-font'),
    fontSize: v('cell-font-size'),
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1,
    whiteSpace: 'pre',
    backgroundColor: v('cell-bg'),
    borderWidth: v('cell-border-width'),
    borderStyle: 'solid',
    borderColor: v('cell-border'),
    borderRadius: v('cell-radius'),
    transition: `border-color ${v('duration')}, background-color ${v('duration')}, box-shadow ${v('duration')}`,
  },
  '@media (hover: hover)': {
    // 悬停选择器优先级更高，排除当前格和选中格，保留它们自己的状态样式。
    [`.antd-ui-verification-code-cells:hover ${cell}:not(${cell}-active):not(${cell}-selected)`]:
      {
        backgroundColor: v('cell-hover-bg'),
        borderColor: v('cell-hover-border'),
      },
  },
  [`${cell}-active`]: {
    backgroundColor: v('cell-active-bg'),
    borderColor: v('cell-active-border'),
    boxShadow: v('cell-active-shadow'),
  },
  [`${cell}-selected`]: {
    backgroundColor: v('cell-selected-bg'),
    borderColor: v('cell-active-border'),
  },
  [`${cell}-active:empty::after`]: {
    content: '""',
    width: v('caret-width'),
    height: '1.1em',
    backgroundColor: 'currentColor',
    animationName: blink,
    animationDuration: '1s',
    animationTimingFunction: 'steps(1)',
    animationIterationCount: 'infinite',
  },
  '@media (prefers-reduced-motion: reduce)': {
    [`${cell}-active:empty::after`]: { animationName: 'none' },
  },
  // 真实输入框盖在格子上，负责输入、粘贴和自动填充。文字由格子绘制。
  // 不用 opacity: 0，否则部分移动端浏览器聚焦后不会弹出键盘。
  '.antd-ui-verification-code-cells > input': {
    'position': 'absolute',
    'inset': 0,
    'boxSizing': 'border-box',
    'width': '100%',
    'height': '100%',
    'margin': 0,
    'padding': 0,
    'border': 0,
    // 不小于 16px，避免 iOS 聚焦时放大页面。
    'fontSize': 16,
    'color': 'transparent',
    'caretColor': 'transparent',
    'background': 'transparent',
    'cursor': 'text',
    '&:disabled': { cursor: 'not-allowed' },
    '&::selection': {
      color: 'transparent',
      background: 'transparent',
    },
  },
  '.antd-ui-verification-code .antd-ui-verification-code-input': {
    flex: '1 1 0',
    minWidth: 0,
    fontVariantNumeric: 'tabular-nums',
  },
  '.antd-ui-verification-code-button': {
    flex: 'none',
    fontVariantNumeric: 'tabular-nums',
  },
  // 保留 antd 自带的透明边框。用 border: none 会把边框色重置为文字色，悬停时闪出边框。
  '.antd-ui-verification-code .antd-ui-verification-code-inline-button': {
    height: 'auto',
    padding: 0,
    fontSize: 'inherit',
  },
};

/** 通过 antd 的样式系统注册验证码组件样式。 */
export function useVerificationCodeStyle(): void {
  const { csp } = useContext(ConfigProvider.ConfigContext);
  useStyleRegister({ ...info, nonce: csp?.nonce }, () => styles);
}
