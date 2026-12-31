/** @vitest-environment node */

import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AmountInput, AmountText } from '../src/index';
import { ensureAmountInputStyles } from '../src/styles';

describe('SSR', () => {
  test('无 DOM 时可渲染金额输入', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <App>
            <Form>
              <Form.Item name="amount" label="金额" initialValue={1234}>
                <AmountInput currency="CNY" rate={7.2} />
              </Form.Item>
            </Form>
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('金额');
    expect(html).toContain('.antd-ui-amount-input');
    expect(html).toContain('88.85');
    expect(() => ensureAmountInputStyles()).not.toThrow();
  });

  test('无 DOM 时可渲染金额展示', () => {
    const cache = createCache();
    const html = renderToString(
      <StyleProvider cache={cache}>
        <ConfigProvider language="zh-CN">
          <AmountText value={123456} currency="CNY" colored autoShrink />
        </ConfigProvider>
      </StyleProvider>,
    );
    expect(html).toContain('¥');
    expect(html).toContain('1,234');
    expect(html).toContain('.56');
    expect(html).toContain('.antd-ui-amount-text');
    expect(extractStyle(cache, true)).toContain(
      '.antd-ui-amount-text{white-space:nowrap;',
    );
    expect(extractStyle(cache, true)).not.toContain(':where(.antd-ui');
  });

  test('开启 layer 时样式进入 antd 层', () => {
    const cache = createCache();
    renderToString(
      <StyleProvider cache={cache} layer>
        <ConfigProvider language="zh-CN">
          <AmountText value={123456} currency="CNY" />
        </ConfigProvider>
      </StyleProvider>,
    );
    expect(extractStyle(cache, true)).toMatch(
      /@layer antd\s*\{\s*\.antd-ui-amount-text\{/,
    );
  });
});
