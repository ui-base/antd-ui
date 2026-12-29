import { useStyleRegister } from '@ant-design/cssinjs';
import type { CSSObject } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { useContext } from 'react';

const info = {
  theme: {} as Parameters<typeof useStyleRegister>[0]['theme'],
  token: {},
  // 用户通过 StyleProvider 开启 layer 时，与 antd 样式进入同一层。
  layer: { name: 'antd' },
  path: ['antd-ui-amount-text'],
};

const styles: CSSObject = {
  '.antd-ui-amount-text': {
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
    unicodeBidi: 'isolate',
  },
  '.antd-ui-amount-text-fit': {
    display: 'inline-block',
    minWidth: 0,
    maxWidth: '100%',
  },
  '.antd-ui-amount-text-content': {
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
