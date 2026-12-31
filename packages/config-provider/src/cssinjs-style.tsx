import { extractStyle, StyleContext } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { useContext } from 'react';
import type { FC } from 'react';

/**
 * 把当前 cssinjs 缓存里的样式写进 HTML。
 * 放在子节点后面，这样 antd 和组件注册过的样式都能抽到。
 */
export const CssinjsStyle: FC = () => {
  const { cache } = useContext(StyleContext);
  const { csp } = useContext(ConfigProvider.ConfigContext);
  const css = extractStyle(cache, true);
  if (!css) {
    return null;
  }

  return (
    <style data-antd-ui-cssinjs="" nonce={csp?.nonce}>
      {css}
    </style>
  );
};
