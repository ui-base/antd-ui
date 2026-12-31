/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { CropUploadFormItem } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染表单项', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <App>
            <Form>
              <CropUploadFormItem formItem={{ name: 'cover', label: '封面' }} />
            </Form>
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('封面');
    expect(html).toContain('上传');
  });

  test('hideLabel 时无 DOM 也不渲染 label 行', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <App>
            <Form>
              <CropUploadFormItem
                formItem={{ name: 'cover', label: '封面', hideLabel: true }}
              />
            </Form>
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).not.toContain('封面');
    expect(html).toContain('上传');
  });

  test('指定 language 时首屏输出对应文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider language="ja-JP">
          <App>
            <Form>
              <CropUploadFormItem formItem={{ name: 'cover', label: '封面' }} />
            </Form>
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('アップロード');
  });
});
