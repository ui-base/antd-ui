/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { CropUpload } from '../src/index';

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
    expect(html).toContain('.antd-ui-crop-upload-field-card');
  });

  test('指定 language 时首屏输出对应文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider language="ja-JP">
          <App>
            <CropUpload />
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('アップロード');
  });
});
