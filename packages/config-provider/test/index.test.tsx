import { Button, ConfigProvider as AntdConfigProvider, theme } from 'antd';
import byBY from 'antd/locale/by_BY';
import enUS from 'antd/locale/en_US';
import sqAL from 'antd/locale/sq_AL';
import zhCN from 'antd/locale/zh_CN';
import { render, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import {
  ConfigProvider,
  createI18n,
  I18N_LANGUAGES,
  useConfig,
  useIsMobile,
  useLanguage,
  useTranslate,
} from '../src/index';
import { i18nLanguageAlias, resolveI18nLanguage } from '../src/i18n/languages';
import { normalizeLanguage, resolveLanguage } from '../src/language';

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const IPAD_UA =
  'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1.2 Mobile/15E148 Safari/604.1';
const DESKTOP_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const ANDROID_TV_UA =
  'Mozilla/5.0 (Linux; Android 12; SMART-TV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const defaultUserAgent = window.navigator.userAgent;

function mockUserAgent(userAgent: string) {
  Object.defineProperty(window.navigator, 'userAgent', {
    configurable: true,
    get: () => userAgent,
  });
}

afterEach(() => {
  mockUserAgent(defaultUserAgent);
  document.documentElement.style.fontSize = '';
});

describe('language', () => {
  test('规范常见语言码', () => {
    expect(normalizeLanguage('zh')).toBe('zh-CN');
    expect(normalizeLanguage('zh-Hans')).toBe('zh-CN');
    expect(normalizeLanguage('zh_TW')).toBe('zh-TW');
    expect(normalizeLanguage('zh-HK')).toBe('zh-HK');
    expect(normalizeLanguage('en-GB')).toBe('en-GB');
    expect(normalizeLanguage('ja')).toBe('ja-JP');
    expect(normalizeLanguage('pt')).toBe('pt-PT');
    expect(normalizeLanguage('xx-YY')).toBe('zh-CN');
    expect(normalizeLanguage('xx-YY', 'en-US')).toBe('en-US');
  });

  test('resolveI18nLanguage 按 RFC 4647 回退', () => {
    expect(resolveI18nLanguage('zh-Hans-CN')).toBe('zh-CN');
    expect(resolveI18nLanguage('zh-Hant')).toBe('zh-TW');
    expect(resolveI18nLanguage('en')).toBe('en-US');
    expect(resolveI18nLanguage('*')).toBeUndefined();
    expect(resolveI18nLanguage('xx-YY')).toBeUndefined();
  });

  test('语言列表与 antd locale 对齐，并识别横线、下划线和大小写', () => {
    expect(I18N_LANGUAGES).toHaveLength(73);
    expect(I18N_LANGUAGES).toContain('sq-AL');
    expect(I18N_LANGUAGES).toContain('be-BY');
    expect(I18N_LANGUAGES).toContain('tk-TM');

    expect(resolveI18nLanguage('zh_CN')).toBe('zh-CN');
    expect(resolveI18nLanguage('zh-cn')).toBe('zh-CN');
    expect(resolveI18nLanguage('zh_cn')).toBe('zh-CN');
    expect(resolveI18nLanguage('ZH-CN')).toBe('zh-CN');
    expect(resolveI18nLanguage('ZH_CN')).toBe('zh-CN');
    expect(resolveI18nLanguage('Zh_cN')).toBe('zh-CN');

    expect(resolveI18nLanguage('by')).toBe('be-BY');
    expect(resolveI18nLanguage('by_BY')).toBe('be-BY');
    expect(resolveI18nLanguage('BY-by')).toBe('be-BY');
    expect(resolveI18nLanguage('tk_TK')).toBe('tk-TM');
    expect(resolveI18nLanguage('TK-tk')).toBe('tk-TM');
    expect(resolveI18nLanguage('sq')).toBe('sq-AL');
    expect(resolveI18nLanguage('sq_AL')).toBe('sq-AL');
    expect(resolveI18nLanguage('uz-latn')).toBe('uz-UZ');
    expect(resolveI18nLanguage('ku')).toBe('kmr-IQ');
    expect(resolveI18nLanguage('ku_IQ')).toBe('ku-IQ');
  });

  test('i18nx 别名覆盖横线、下划线和大小写', () => {
    expect(i18nLanguageAlias['zh-CN']).toBe('zh-CN');
    expect(i18nLanguageAlias['zh_CN']).toBe('zh-CN');
    expect(i18nLanguageAlias['zh-cn']).toBe('zh-CN');
    expect(i18nLanguageAlias['zh_cn']).toBe('zh-CN');
    expect(i18nLanguageAlias['ZH-CN']).toBe('zh-CN');
    expect(i18nLanguageAlias['ZH_CN']).toBe('zh-CN');
    expect(i18nLanguageAlias['Zh_cN']).toBe('zh-CN');
    expect(i18nLanguageAlias['by_BY']).toBe('be-BY');
    expect(i18nLanguageAlias['TK-tk']).toBe('tk-TM');
    expect(i18nLanguageAlias['UZ_latn']).toBe('uz-UZ');
  });

  test('显式 language 优先于 antd locale', () => {
    expect(resolveLanguage({ language: 'en-US', antdLocale: 'zh-cn' })).toBe('en-US');
    expect(resolveLanguage({ antdLocale: 'zh-cn' })).toBe('zh-CN');
    expect(resolveLanguage({ browserLanguage: 'ja-JP' })).toBe('ja-JP');
    expect(resolveLanguage({})).toBe('zh-CN');
    expect(resolveLanguage({ fallbackLanguage: 'en-US' })).toBe('en-US');
    expect(resolveLanguage({ language: 'xx-YY', fallbackLanguage: 'en-US' })).toBe(
      'en-US',
    );
  });
});

describe('ConfigProvider', () => {
  test('透传 children', () => {
    render(
      <ConfigProvider>
        <span>ready</span>
      </ConfigProvider>,
    );
    expect(screen.getByText('ready')).toBeInTheDocument();
  });

  test('PC 与 H5 都会加快 antd 动画时长', () => {
    function MotionProbe() {
      const { token } = theme.useToken();
      return (
        <span>
          {token.motionDurationFast}/{token.motionDurationMid}/{token.motionDurationSlow}
        </span>
      );
    }

    const { rerender } = render(
      <ConfigProvider isMobile={false}>
        <MotionProbe />
      </ConfigProvider>,
    );

    expect(screen.getByText('0.05s/0.1s/0.15s')).toBeInTheDocument();

    rerender(
      <ConfigProvider isMobile>
        <MotionProbe />
      </ConfigProvider>,
    );

    expect(screen.getByText('0.05s/0.1s/0.15s')).toBeInTheDocument();
  });

  test('外层关闭动画时仍保持 0s', () => {
    function MotionProbe() {
      const { token } = theme.useToken();
      return <span>{token.motionDurationSlow}</span>;
    }

    render(
      <AntdConfigProvider theme={{ token: { motion: false } }}>
        <ConfigProvider isMobile={false}>
          <MotionProbe />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(screen.getByText('0s')).toBeInTheDocument();
  });

  test('已配置的动画时长会保留，未配置的档位仍用默认加快值', () => {
    function MotionProbe() {
      const { token } = theme.useToken();
      return (
        <span>
          {token.motionDurationFast}/{token.motionDurationMid}/{token.motionDurationSlow}
        </span>
      );
    }

    const { rerender } = render(
      <ConfigProvider isMobile={false} theme={{ token: { motionDurationSlow: '0.28s' } }}>
        <MotionProbe />
      </ConfigProvider>,
    );

    expect(screen.getByText('0.05s/0.1s/0.28s')).toBeInTheDocument();

    rerender(
      <AntdConfigProvider
        theme={{
          token: {
            motionDurationFast: '0.08s',
            motionDurationMid: '0.16s',
            motionDurationSlow: '0.24s',
          },
        }}
      >
        <ConfigProvider isMobile={false}>
          <MotionProbe />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(screen.getByText('0.08s/0.16s/0.24s')).toBeInTheDocument();
  });

  test('可直接接收 antd locale 与 theme', () => {
    function Demo() {
      const { token } = theme.useToken();
      return (
        <span>
          {useLanguage()}/{token.colorInfo}
        </span>
      );
    }

    render(
      <ConfigProvider
        isMobile={false}
        locale={enUS}
        theme={{ token: { colorInfo: '#123456' } }}
      >
        <Demo />
      </ConfigProvider>,
    );

    expect(screen.getByText('en-US/#123456')).toBeInTheDocument();
  });

  test('H5 时全局抬高 antd 字号与控件高度', () => {
    const { rerender } = render(
      <ConfigProvider isMobile={false}>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    const pcButton = screen.getByRole('button', { name: /保\s*存/ });
    expect(getComputedStyle(pcButton).fontSize).toBe('14px');
    expect(getComputedStyle(pcButton).height).toBe('32px');

    rerender(
      <ConfigProvider isMobile>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    const mobileButton = screen.getByRole('button', { name: /保\s*存/ });
    expect(getComputedStyle(mobileButton).fontSize).toBe('16px');
    expect(getComputedStyle(mobileButton).height).toBe('40px');
    expect(mobileButton.className).not.toContain('ant-btn-lg');
  });

  test('把当前正文字号写到 html，作为 rem 基准', () => {
    document.documentElement.style.fontSize = '20px';

    const { rerender, unmount } = render(
      <ConfigProvider isMobile={false}>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    expect(document.documentElement.style.fontSize).toBe('14px');

    rerender(
      <ConfigProvider isMobile>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    expect(document.documentElement.style.fontSize).toBe('16px');

    rerender(
      <ConfigProvider isMobile={false} theme={{ token: { fontSize: 15 } }}>
        <Button>保存</Button>
      </ConfigProvider>,
    );

    expect(document.documentElement.style.fontSize).toBe('15px');

    unmount();
    expect(document.documentElement.style.fontSize).toBe('20px');
  });

  test('PC 时 html 字号跟随外层 antd 主题', () => {
    render(
      <AntdConfigProvider theme={{ token: { fontSize: 18 } }}>
        <ConfigProvider isMobile={false}>
          <Button>保存</Button>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(document.documentElement.style.fontSize).toBe('18px');
  });

  test('可通过 props 覆盖 isMobile 与 language', () => {
    function Demo() {
      const config = useConfig();
      return (
        <span>
          {config.isMobile ? 'H5' : 'PC'}-{config.language}
        </span>
      );
    }

    render(
      <ConfigProvider isMobile language="en-US">
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('H5-en-US')).toBeInTheDocument();
  });

  test('无法识别语言时使用 fallbackLanguage', () => {
    function Demo() {
      const config = useConfig();
      return (
        <span>
          {config.language}-{config.fallbackLanguage}
        </span>
      );
    }

    render(
      <ConfigProvider language="xx-YY" fallbackLanguage="en-US">
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('en-US-en-US')).toBeInTheDocument();
  });

  test('可下发组件局部样式配置', () => {
    function Demo() {
      const config = useConfig();
      return <span>{config.components?.notice?.className}</span>;
    }

    render(
      <ConfigProvider components={{ notice: { className: 'notice-local' } }}>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('notice-local')).toBeInTheDocument();
  });

  test('嵌套时继承外层配置', () => {
    const { result } = renderHook(() => useConfig(), {
      wrapper: ({ children }) => (
        <ConfigProvider
          isMobile
          language="ja-JP"
          fallbackLanguage="en-US"
          locale={zhCN}
          components={{
            notice: { className: 'a', styles: { root: { color: 'red' } } },
            ScrollView: { showScrollbar: 'system', thickness: 10, thumbColor: '#999' },
          }}
          amount={{ scale: 1, rate: 2, currency: 'USD', precision: 3 }}
        >
          <ConfigProvider
            components={{ notice: { className: 'b', styles: { root: { margin: 0 } } } }}
            amount={{ rate: 7 }}
          >
            {children}
          </ConfigProvider>
        </ConfigProvider>
      ),
    });
    expect(result.current).toMatchObject({
      isMobile: true,
      language: 'ja-JP',
      fallbackLanguage: 'en-US',
      components: {
        notice: { className: 'a b', styles: { root: { color: 'red', margin: 0 } } },
        ScrollView: { showScrollbar: 'system', thickness: 10, thumbColor: '#999' },
      },
      amount: { scale: 1, rate: 7, currency: 'USD', precision: 3 },
    });
  });

  test('嵌套时内层配置优先', () => {
    const { result } = renderHook(() => useConfig(), {
      wrapper: ({ children }) => (
        <ConfigProvider
          isMobile
          language="ja-JP"
          amount={{ scale: 1, currency: 'USD', precision: 3 }}
          components={{ ScrollView: { showScrollbar: 'system', thickness: 10 } }}
        >
          <ConfigProvider
            isMobile={false}
            locale={enUS}
            amount={{ currency: 'EUR' }}
            components={{ ScrollView: { showScrollbar: 'always', thumbColor: '#333' } }}
          >
            {children}
          </ConfigProvider>
        </ConfigProvider>
      ),
    });
    expect(result.current.isMobile).toBe(false);
    expect(result.current.language).toBe('en-US');
    expect(result.current.amount).toEqual({ scale: 1, currency: 'EUR' });
    expect(result.current.components?.ScrollView).toEqual({
      showScrollbar: 'always',
      thickness: 10,
      thumbColor: '#333',
    });
  });

  test('未传 language 时跟随自身 locale', () => {
    function Demo() {
      return <span>{useLanguage()}</span>;
    }

    render(
      <ConfigProvider locale={enUS}>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('en-US')).toBeInTheDocument();
  });

  test('未传 language 时跟随 antd locale', () => {
    function Demo() {
      return <span>{useLanguage()}</span>;
    }

    render(
      <AntdConfigProvider locale={enUS}>
        <ConfigProvider>
          <Demo />
        </ConfigProvider>
      </AntdConfigProvider>,
    );
    expect(screen.getByText('en-US')).toBeInTheDocument();
  });

  test('跟随 antd 非规范 locale 字段', () => {
    function Demo() {
      return <span>{useLanguage()}</span>;
    }

    const { rerender } = render(
      <AntdConfigProvider locale={byBY}>
        <ConfigProvider>
          <Demo />
        </ConfigProvider>
      </AntdConfigProvider>,
    );
    expect(screen.getByText('be-BY')).toBeInTheDocument();

    rerender(
      <AntdConfigProvider locale={sqAL}>
        <ConfigProvider>
          <Demo />
        </ConfigProvider>
      </AntdConfigProvider>,
    );
    expect(screen.getByText('sq-AL')).toBeInTheDocument();
  });

  test('按 User-Agent 自动判断 isMobile', () => {
    mockUserAgent(IPHONE_UA);

    function Demo() {
      return <span>{useIsMobile() ? 'H5' : 'PC'}</span>;
    }

    render(
      <ConfigProvider>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('H5')).toBeInTheDocument();
  });

  test('平板按移动端处理，电视按电脑处理', () => {
    function Demo() {
      return <span>{useIsMobile() ? 'H5' : 'PC'}</span>;
    }

    const { rerender } = render(
      <ConfigProvider userAgent={IPAD_UA}>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('H5')).toBeInTheDocument();

    rerender(
      <ConfigProvider userAgent={ANDROID_TV_UA}>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('PC')).toBeInTheDocument();
  });

  test('传入 userAgent 时按这段字符串判断，isMobile 仍可覆盖', () => {
    mockUserAgent(DESKTOP_UA);

    function Demo() {
      return <span>{useIsMobile() ? 'H5' : 'PC'}</span>;
    }

    const { rerender } = render(
      <ConfigProvider userAgent={IPHONE_UA}>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('H5')).toBeInTheDocument();

    rerender(
      <ConfigProvider userAgent={IPHONE_UA} isMobile={false}>
        <Demo />
      </ConfigProvider>,
    );
    expect(screen.getByText('PC')).toBeInTheDocument();
  });
});

describe('useConfig fallback', () => {
  test('未包裹 Provider 时仍可读取全局判断结果', () => {
    const wrapper = (props: { children: ReactNode }) => (
      <AntdConfigProvider locale={zhCN}>{props.children}</AntdConfigProvider>
    );
    const { result } = renderHook(() => useConfig(), { wrapper });
    expect(result.current.isMobile).toBe(false);
    expect(result.current.language).toBe('zh-CN');
    expect(result.current.fallbackLanguage).toBe('zh-CN');
  });
});

describe('createI18n', () => {
  test('全部语言同步可读，别名写法也能命中', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
        'ja-jp': { hello: 'こんにちは' },
        'de-de': { hello: 'Hallo' },
      },
    });

    expect(i18n.t('hello', {}, 'zh-CN')).toBe('你好');
    expect(i18n.t('hello', {}, 'zh_cn')).toBe('你好');
    expect(i18n.t('hello', {}, 'ZH_CN')).toBe('你好');
    expect(i18n.t('hello', {}, 'en-GB')).toBe('Hello');
    expect(i18n.t('hello', {}, 'EN_us')).toBe('Hello');
    expect(i18n.t('hello', {}, 'ja-JP')).toBe('こんにちは');
    expect(i18n.t('hello', {}, 'JA_jp')).toBe('こんにちは');
    expect(i18n.t('hello', {}, 'de-DE')).toBe('Hallo');
  });

  test('ConfigProvider 切换语言后 useTranslate 立即读到对应文案', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
        'ja-jp': { hello: 'こんにちは' },
      },
    });

    function Demo() {
      const t = useTranslate(i18n);
      return <span>{t('hello')}</span>;
    }

    render(
      <ConfigProvider language="ja-JP">
        <Demo />
      </ConfigProvider>,
    );

    expect(screen.getByText('こんにちは')).toBeInTheDocument();
  });

  test('缺语言包时回退 fallbackLanguage', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
      },
      fallbackLanguage: 'en-US',
    });

    expect(i18n.t('hello', {}, 'ja-JP')).toBe('Hello');
    expect(i18n.t('hello', {}, 'fr-CA')).toBe('Hello');
  });

  test('缺语言包且未指定 fallbackLanguage 时回退 zh-CN', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
      },
    });

    expect(i18n.t('hello', {}, 'ja-JP')).toBe('你好');
  });

  test('指定 fallbackLanguage 后，未传语言也读回退文案', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
      },
      fallbackLanguage: 'en-US',
    });

    expect(i18n.t('hello')).toBe('Hello');
  });

  test('回退语言包缺失时抛错，不改用其它语言', () => {
    expect(() =>
      createI18n({
        locales: {
          'zh-cn': { hello: '你好' },
        },
        fallbackLanguage: 'en-US',
      }),
    ).toThrow('缺少回退语言包：en-us');
  });

  test('ConfigProvider 的 fallbackLanguage 作用于缺语言包', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
      },
    });

    function Demo() {
      const t = useTranslate(i18n);
      return <span>{t('hello')}</span>;
    }

    render(
      <ConfigProvider language="ja-JP" fallbackLanguage="en-US">
        <Demo />
      </ConfigProvider>,
    );

    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  test('嵌套 ConfigProvider 时缺语言包跟随本层 fallbackLanguage', () => {
    const i18n = createI18n({
      locales: {
        'zh-cn': { hello: '你好' },
        'en-us': { hello: 'Hello' },
      },
    });

    function Demo() {
      const t = useTranslate(i18n);
      return <span>{t('hello')}</span>;
    }

    render(
      <ConfigProvider language="ja-JP" fallbackLanguage="en-US">
        <Demo />
        <ConfigProvider fallbackLanguage="zh-CN">
          <Demo />
        </ConfigProvider>
      </ConfigProvider>,
    );

    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('你好')).toBeInTheDocument();
  });
});
