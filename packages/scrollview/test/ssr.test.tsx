/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { ScrollView } from '../src/index';

describe('SSR', () => {
  test('无 DOM 时可渲染滚动容器，并带上结构和样式', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <ScrollView maxHeight={240}>
            <p>可滚动内容</p>
          </ScrollView>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-scrollview');
    expect(html).toContain('antd-ui-scrollview-viewport');
    expect(html).toContain('.antd-ui-scrollview-viewport');
    expect(html).toContain('overflow: auto');
    expect(html).toContain('scrollbar-width: none');
    expect(html).toContain('可滚动内容');
    expect(html).toContain('max-height:240px');
    expect(html).not.toMatch(/class="[^"]*antd-ui-scrollview-active/);
    expect(html).not.toContain('data-antd-ui-scrollbar-probe');
  });

  test('写明始终显示时首屏带上显示 class', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <ScrollView maxHeight={240} showScrollbar="always">
            <p>可滚动内容</p>
          </ScrollView>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toMatch(/class="[^"]*antd-ui-scrollview-active/);
  });

  test('统一外观会写进首屏样式变量', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider
          components={{ ScrollView: { thickness: 12, thumbColor: 'rgb(10, 20, 30)' } }}
        >
          <ScrollView maxHeight={240}>
            <p>可滚动内容</p>
          </ScrollView>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('--antd-ui-scrollview-thickness:12px');
    expect(html).toContain('--antd-ui-scrollview-thumb:rgb(10, 20, 30)');
  });

  test('手机端首屏走原生滚动条，不输出自定义轨道', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <ScrollView>
            <p>手机内容</p>
          </ScrollView>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-scrollview-mobile');
    expect(html).toContain('antd-ui-scrollview-native');
    expect(html).not.toMatch(/class="[^"]*antd-ui-scrollview-viewport/);
    expect(html).toContain('overflow: auto');
    expect(html).toContain('手机内容');
    expect(html).not.toMatch(/class="[^"]*antd-ui-scrollview-bar/);
  });
});
