/** @vitest-environment node */

import { ConfigProvider as AntdConfigProvider } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveDrawer } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染关闭的抽屉，并带上安全区样式', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider>
        <AdaptiveDrawer open={false} title="标题" placement="bottom" onClose={() => {}}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(html).toContain('.antd-ui-adaptive-drawer');
    expect(html).toContain('safe-area-inset-bottom');
    expect(html).toContain('safe-area-inset-top');
    expect(html).toContain('padding-inline: var(--ant-padding, 16px)');
    expect(html).not.toContain('>内容<');
  });

  test('打开时无 DOM 也不抛错，并带上安全区样式', () => {
    const html = renderToString(
      <AntdConfigProvider>
        <AdaptiveDrawer open title="筛选" placement="right" onClose={() => {}}>
          抽屉内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(html).toContain('.antd-ui-adaptive-drawer');
    expect(html).toContain('safe-area-inset-right');
  });
});
