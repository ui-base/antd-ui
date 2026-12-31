/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveDatePicker } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染日期选择', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptiveDatePicker />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('ant-picker');
    expect(html).toContain('.antd-ui-adaptive-date-picker-panel');
    expect(html).toContain('请选择日期');
  });
});
