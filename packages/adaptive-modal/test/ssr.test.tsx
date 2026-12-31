/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveModal } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染关闭的弹窗', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider>
        <ConfigProvider>
          <AdaptiveModal open={false} title="标题" onCancel={() => {}}>
            内容
          </AdaptiveModal>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('.antd-ui-adaptive-modal');
    expect(html).not.toContain('>内容<');
  });
});
