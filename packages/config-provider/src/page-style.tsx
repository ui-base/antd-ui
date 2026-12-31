import { StyleContext } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { useContext } from 'react';
import type { FC } from 'react';
import { MOBILE_CLASS } from './touch-hover';

type OwnProps = {
  fontSize: number;
  isMobile: boolean;
};

/**
 * 输出页面级基础样式。
 * 只应在最外层 `ConfigProvider` 里渲染。
 */
export const PageStyle: FC<OwnProps> = (props) => {
  const { csp } = useContext(ConfigProvider.ConfigContext);
  const { layer } = useContext(StyleContext);
  const pageStyle = `
html {
  font-size: ${props.fontSize}px;
}

body {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

p {
  margin: 0;
}
`;
  // 用户开启 StyleProvider layer 时，与 antd 样式进入同一层，避免未分层的 `p` 规则压过组件样式。
  const css = layer ? `@layer antd {${pageStyle}}\n` : pageStyle;

  return (
    <>
      {props.isMobile ? (
        <script
          data-antd-ui-mobile=""
          nonce={csp?.nonce}
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('${MOBILE_CLASS}')`,
          }}
        />
      ) : null}
      <style data-antd-ui-page="" nonce={csp?.nonce}>
        {css}
      </style>
    </>
  );
};
