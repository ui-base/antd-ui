import { ConfigProvider } from 'antd';
import { useContext } from 'react';
import type { FC } from 'react';

type OwnProps = {
  /** 对应原来的 style 节点 id，测试和客户端查找还用这个值。 */
  id: string;
  css: string;
};

/**
 * 在渲染阶段输出组件样式。
 * SSR 时这段 CSS 会进首屏 HTML，避免挂载后再插入造成跳动。
 */
export const InlineStyle: FC<OwnProps> = (props) => {
  const { csp } = useContext(ConfigProvider.ConfigContext);
  return (
    <style id={props.id} data-antd-ui-style={props.id} nonce={csp?.nonce}>
      {props.css}
    </style>
  );
};
