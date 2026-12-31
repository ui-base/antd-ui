/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { TiptapEditor, TiptapReview } from '../src/index';
import { ensureTiptapStyles } from '../src/styles';

describe('SSR', () => {
  test('无 DOM 时可渲染编辑器与只读内容', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <App>
            <Form>
              <Form.Item>
                <TiptapEditor defaultValue="<p>你好</p>" />
              </Form.Item>
            </Form>
            <TiptapReview html="<p>预览内容</p><script>alert(1)</script>" />
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-tiptap');
    expect(html).toContain('.antd-ui-tiptap');
    expect(html).toContain('请输入正文');
    expect(html).toContain('预览内容');
    expect(html).not.toContain('<script>');
    expect(() => ensureTiptapStyles()).not.toThrow();
  });

  test('指定 language 时首屏输出对应文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider language="ja-JP">
          <App>
            <TiptapEditor defaultValue="<p>你好</p>" />
          </App>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('本文を入力');
    expect(html).not.toContain('<script>');
    expect(() => ensureTiptapStyles()).not.toThrow();
  });
});
