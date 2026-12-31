/** @vitest-environment node */

import {
  ConfigProvider as AntdUiConfigProvider,
  useConfig,
} from '@antd-ui/config-provider';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { useNotice } from '../src/index';
import { resolveNoticeTexts } from '../src/locale';
import { showMobileToast } from '../src/mobile-toast';
import { ensureNoticeStyles } from '../src/styles';

function Probe() {
  const notice = useNotice();
  return <span>{notice.isMobile ? 'H5' : 'PC'}</span>;
}

function NoticeTextProbe() {
  useNotice();
  const { language, fallbackLanguage } = useConfig();
  const texts = resolveNoticeTexts({ locale: language, fallbackLanguage });
  return (
    <span>
      {texts.ok}/{texts.cancel}/{texts.iSee}
    </span>
  );
}

describe('SSR', () => {
  test('无 DOM 时可调用 useNotice，命令式 toast 不会抛错', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <ConfigProvider locale={zhCN}>
        <AntdUiConfigProvider>
          <App>
            <Probe />
          </App>
        </AntdUiConfigProvider>
      </ConfigProvider>,
    );

    expect(html).toContain('PC');
    expect(() => ensureNoticeStyles()).not.toThrow();
    expect(() => showMobileToast('提示', 'info')).not.toThrow();
  });

  test('指定 language 时首屏输出对应按钮文案', () => {
    const html = renderToString(
      <ConfigProvider locale={zhCN}>
        <AntdUiConfigProvider language="ja-JP">
          <App>
            <NoticeTextProbe />
          </App>
        </AntdUiConfigProvider>
      </ConfigProvider>,
    );

    expect(html).toContain('OK');
    expect(html).toContain('キャンセル');
    expect(html).toContain('了解');
  });

  test('无法识别语言时首屏回退 fallbackLanguage', () => {
    const html = renderToString(
      <ConfigProvider locale={zhCN}>
        <AntdUiConfigProvider language="xx-YY" fallbackLanguage="en-US">
          <App>
            <NoticeTextProbe />
          </App>
        </AntdUiConfigProvider>
      </ConfigProvider>,
    );

    expect(html).toContain('Cancel');
    expect(html).toContain('Got it');
  });
});
