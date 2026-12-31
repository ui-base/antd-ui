/** @vitest-environment node */

import { Button } from 'antd';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { ConfigProvider, createI18n, useConfig, useTranslate } from '../src/index';

const i18n = createI18n({
  locales: {
    'zh-cn': { hello: '你好' },
    'en-us': { hello: 'Hello' },
    'ja-jp': { hello: 'こんにちは' },
  },
});

function Probe() {
  const config = useConfig();
  const t = useTranslate(i18n);
  return (
    <span>
      {config.isMobile ? 'H5' : 'PC'}/{config.language}/{t('hello')}
    </span>
  );
}

describe('SSR', () => {
  test('无 DOM 时可渲染，并回退到 PC 与 zh-CN', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <ConfigProvider>
        <Probe />
      </ConfigProvider>,
    );

    expect(html).toContain('PC');
    expect(html).toContain('zh-CN');
    expect(html).toContain('你好');
  });

  test('显式 language 与 isMobile 会进入首屏 HTML', () => {
    const html = renderToString(
      <ConfigProvider isMobile language="en-US">
        <Probe />
      </ConfigProvider>,
    );

    expect(html).toContain('H5');
    expect(html).toContain('en-US');
    expect(html).toContain('Hello');
  });

  test('非中英文也会在首屏输出对应文案', () => {
    const html = renderToString(
      <ConfigProvider language="ja-JP">
        <Probe />
      </ConfigProvider>,
    );

    expect(html).toContain('ja-JP');
    expect(html).toContain('こんにちは');
  });

  test('无法识别语言时回退到 fallbackLanguage', () => {
    const html = renderToString(
      <ConfigProvider language="xx-YY" fallbackLanguage="en-US">
        <Probe />
      </ConfigProvider>,
    );

    expect(html).toContain('en-US');
    expect(html).toContain('Hello');
  });

  test('当前语言缺包时首屏回退 fallbackLanguage', () => {
    const missingJa = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
      },
    });

    function MissingProbe() {
      const t = useTranslate(missingJa);
      return <span>{t('hello')}</span>;
    }

    const html = renderToString(
      <ConfigProvider language="ja-JP" fallbackLanguage="en-US">
        <MissingProbe />
      </ConfigProvider>,
    );

    expect(html).toContain('Hello');
    expect(html).not.toContain('你好');
  });

  test('无 DOM 时可渲染 antd 按钮', () => {
    const html = renderToString(
      <ConfigProvider isMobile>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    expect(html).toContain('ant-btn');
    expect(html).toContain('保');
    expect(html).toContain('存');
  });
});
