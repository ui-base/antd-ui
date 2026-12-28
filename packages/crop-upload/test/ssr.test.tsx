/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { CropUpload } from '../src/index.ts';

describe('SSR', () => {
  test('无 DOM 时可渲染上传入口', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <App>
            <CropUpload />
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('上传');
  });
});
