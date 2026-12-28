/** @vitest-environment node */

import { ConfigProvider as AntdUiConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { showMobileToast } from '../src/mobile-toast.tsx';
import { ensureNoticeStyles } from '../src/styles.ts';
import { useNotice } from '../src/index.ts';

function Probe() {
  const notice = useNotice();
  return <span>{notice.isMobile ? 'H5' : 'PC'}</span>;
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
});
