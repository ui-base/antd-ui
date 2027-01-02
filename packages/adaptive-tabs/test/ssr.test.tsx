/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveTabs } from '../src/index';
import { ensureAdaptiveTabsStyles } from '../src/styles';

describe('SSR', () => {
  test('无 DOM 时可渲染标签页', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptiveTabs
            items={[
              { key: 'apple', label: '苹果', children: '苹果内容' },
              { key: 'banana', label: '香蕉', children: '香蕉内容' },
            ]}
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('ant-tabs');
    expect(html).toContain('antd-ui-adaptive-tabs');
    expect(html).toContain('.antd-ui-adaptive-tabs');
    expect(html).toContain('overflow-x: auto');
    expect(html).toContain('苹果');
    expect(html).toContain('苹果内容');
    expect(() => ensureAdaptiveTabsStyles()).not.toThrow();
  });
});
