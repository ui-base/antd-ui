/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveSelect } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染选择器', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider>
        <ConfigProvider isMobile>
          <AdaptiveSelect
            options={[{ value: 'apple', label: '苹果' }]}
            placeholder="请选择"
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('ant-select');
    expect(html).toContain('.antd-ui-adaptive-select-list-item');
    expect(html).toContain('请选择');
  });
});
