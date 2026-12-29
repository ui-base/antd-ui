import { useStyleRegister } from '@ant-design/cssinjs';
import type { CSSObject } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { useContext } from 'react';

const info = {
  theme: {} as Parameters<typeof useStyleRegister>[0]['theme'],
  token: {},
  path: ['antd-ui-amount-text'],
};

// `:where` 不增加优先级，用户的 className 可以直接覆盖。
const styles: CSSObject = {
  ':where(.antd-ui-amount-text)': {
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
    unicodeBidi: 'isolate',
  },
  ':where(.antd-ui-amount-text-fit)': {
    display: 'inline-block',
    minWidth: 0,
    maxWidth: '100%',
  },
  ':where(.antd-ui-amount-text-content)': {
    display: 'inline-block',
    whiteSpace: 'nowrap',
  },
  '.antd-ui-amount-text-fixed': {
    direction: 'ltr',
    unicodeBidi: 'isolate',
  },
  '.antd-ui-amount-text-fixed > .antd-ui-amount-text-symbol': {
    unicodeBidi: 'isolate',
  },
};

/** 通过 antd 的样式系统注册金额展示样式，SSR 时可随 antd 样式一起提取。 */
export function useAmountTextStyle(): void {
  const { csp } = useContext(ConfigProvider.ConfigContext);
  useStyleRegister({ ...info, nonce: csp?.nonce }, () => styles);
}
