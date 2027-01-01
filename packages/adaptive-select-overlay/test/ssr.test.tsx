/** @vitest-environment node */

import { ConfigProvider as AntdConfigProvider } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveSelectOverlay } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染关闭的确认层', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider>
        <AdaptiveSelectOverlay
          open={false}
          title="选择"
          onClose={() => {}}
          onOk={() => {}}
        >
          内容
        </AdaptiveSelectOverlay>
      </AntdConfigProvider>,
    );

    expect(html).toContain('.antd-ui-adaptive-select-overlay');
    expect(html).toContain('.antd-ui-adaptive-drawer');
    expect(html).toContain('safe-area-inset-bottom');
    expect(html).not.toContain('内容');
  });
});
