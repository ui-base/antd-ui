/** @vitest-environment node */

import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { VerificationCodeInput } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染验证码输入', () => {
    expect(typeof document).toBe('undefined');
    const cache = createCache();
    const html = renderToString(
      <StyleProvider cache={cache}>
        <AntdConfigProvider locale={zhCN}>
          <ConfigProvider>
            <App>
              <Form>
                <Form.Item name="code" label="验证码" initialValue="1234">
                  <VerificationCodeInput onSend={() => {}} />
                </Form.Item>
                <Form.Item name="otp" label="分格" initialValue="98">
                  <VerificationCodeInput layout="otp" onSend={() => {}} />
                </Form.Item>
              </Form>
            </App>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );
    expect(html).toContain('验证码');
    expect(html).toContain('1234');
    expect(html).toContain('获取验证码');
    expect(html.match(/class="antd-ui-verification-code-cell"/g)).toHaveLength(6);
    expect(html).toContain('.antd-ui-verification-code');
    expect(extractStyle(cache, true)).toContain('.antd-ui-verification-code{');
    expect(extractStyle(cache, true)).not.toContain(':where(.antd-ui');
  });

  test('指定 language 时首屏输出对应文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider language="ja-JP">
          <App>
            <VerificationCodeInput onSend={() => {}} />
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('コードを送信');
  });

  test('开启 layer 时样式进入 antd 层', () => {
    const cache = createCache();
    renderToString(
      <StyleProvider cache={cache} layer>
        <ConfigProvider>
          <VerificationCodeInput layout="otp" onSend={() => {}} />
        </ConfigProvider>
      </StyleProvider>,
    );
    expect(extractStyle(cache, true)).toMatch(
      /@layer antd\s*\{\s*\.antd-ui-verification-code\{/,
    );
  });
});
