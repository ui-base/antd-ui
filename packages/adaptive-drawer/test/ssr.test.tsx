/** @vitest-environment node */

import { ConfigProvider as AntdConfigProvider } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveDrawer } from '../src/index.ts';

describe('SSR', () => {
  test('无 DOM 时可渲染关闭的抽屉', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider>
        <AdaptiveDrawer open={false} title="选择" onClose={() => {}} onOk={() => {}}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(html).not.toContain('内容');
  });
});
