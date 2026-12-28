/** @vitest-environment node */

import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { ConfigProvider, createI18n, useConfig, useTranslate } from '../src/index.ts';

const i18n = createI18n({
  zh: { hello: '你好' },
  en: { hello: 'Hello' },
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
});
