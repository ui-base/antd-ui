/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { QuantityInput } from '../src/index';
import { ensureQuantityInputStyles } from '../src/styles';

describe('SSR', () => {
  test('无 DOM 时可渲染数量输入', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <App>
            <Form>
              <Form.Item name="count" label="数量" initialValue={2}>
                <QuantityInput max={9} />
              </Form.Item>
            </Form>
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('数量');
    expect(html).toContain('.antd-ui-quantity-input');
    expect(html).toContain('减少数量');
    expect(html).toContain('增加数量');
    expect(() => ensureQuantityInputStyles()).not.toThrow();
  });

  test('指定 language 时首屏输出对应文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider language="ja-JP">
          <App>
            <QuantityInput max={9} />
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('数量を減らす');
    expect(html).toContain('数量を増やす');
  });
});
