/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { Button, ConfigProvider as AntdConfigProvider } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { TouchFeedback } from '../src/index.ts';

describe('SSR', () => {
  test('无 DOM 时可渲染 antd 按钮', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider>
        <ConfigProvider isMobile>
          <TouchFeedback>
            <Button>保存</Button>
          </TouchFeedback>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('ant-btn');
    expect(html).toContain('保');
    expect(html).toContain('存');
  });
});
