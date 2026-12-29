/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AmountInput } from '../src/index';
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
    expect(html).toContain('88.85');
    expect(() => ensureAmountInputStyles()).not.toThrow();
  });
});
