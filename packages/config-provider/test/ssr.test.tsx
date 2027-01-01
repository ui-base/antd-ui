/** @vitest-environment node */

import { StyleProvider } from '@ant-design/cssinjs';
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

  test('传入手机 userAgent 时首屏按移动端输出', () => {
    const html = renderToString(
      <ConfigProvider userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1">
        <Probe />
      </ConfigProvider>,
    );

    expect(html).toContain('H5');
    expect(html).toContain('font-size: 16px');
    expect(html).toContain("classList.add('antd-ui-mobile')");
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

  test('首屏 HTML 直接带上整页基础样式', () => {
    const html = renderToString(
      <ConfigProvider>
        <p>说明</p>
        <Probe />
      </ConfigProvider>,
    );

    expect(html).toContain('data-antd-ui-page');
    expect(html).toContain('-webkit-font-smoothing: antialiased');
    expect(html).toContain('-moz-osx-font-smoothing: grayscale');
    expect(html).toContain('margin: 0');
    expect(html).toContain('font-size: 14px');
    expect(html).toContain('说明');
  });

  test('手机模式首屏带上根字号和移动端 class 脚本', () => {
    const html = renderToString(
      <ConfigProvider isMobile>
        <p>说明</p>
      </ConfigProvider>,
    );

    expect(html).toContain('font-size: 16px');
    expect(html).toContain("classList.add('antd-ui-mobile')");
    expect(html).toContain('antd-ui-touch-feedback-style');
  });

  test('开启 layer 时首屏样式进入 antd 层', () => {
    const html = renderToString(
      <StyleProvider layer>
        <ConfigProvider>
          <p>说明</p>
        </ConfigProvider>
      </StyleProvider>,
    );

    expect(html).toContain('@layer antd');
    expect(html).toContain('margin: 0');
  });

  test('传入 csp.nonce 时写到页面样式上', () => {
    const html = renderToString(
      <ConfigProvider csp={{ nonce: 'page-style-nonce' }}>
        <p>说明</p>
      </ConfigProvider>,
    );

    expect(html).toContain('nonce="page-style-nonce"');
  });

  test('无 DOM 时可渲染 antd 按钮', () => {
    const html = renderToString(
      <ConfigProvider isMobile>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    expect(html).toContain('ant-btn');
    expect(html).toContain('.ant-btn');
    expect(html).toContain('保');
    expect(html).toContain('存');
  });
});
