/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptivePagination } from '../src/index';
import { ensureAdaptivePaginationStyles } from '../src/styles';

describe('SSR', () => {
  test('无 DOM 时可渲染手机分页，并带上当前语言文案和样式', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptivePagination defaultCurrent={2} pageSize={10} total={35} />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-adaptive-pagination');
    expect(html).toContain('antd-ui-adaptive-pagination-mobile');
    expect(html).toContain('.antd-ui-adaptive-pagination-mobile');
    expect(html).toContain('justify-content: center');
    expect(html).toContain('antd-ui-adaptive-pagination-mobile-center');
    expect(html).toContain('min-width: 3.5em');
    expect(html).toContain('上一页');
    expect(html).toContain('下一页');
    expect(html).toContain('antd-ui-adaptive-tooltip-longpress');
    expect(html).toContain('anticon-left');
    expect(html).toContain('anticon-right');
    expect(html).toContain('2 / 4');
    expect(html).not.toContain('共 35 条');
    expect(html).not.toContain('10 条/页');
    expect(() => ensureAdaptivePaginationStyles()).not.toThrow();
  });

  test('无 DOM 时可按语言输出手机分页文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile language="ja-JP">
          <AdaptivePagination pageSize={10} total={35} />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('前へ');
    expect(html).toContain('次へ');
    expect(html).not.toContain('全 35 件');
  });

  test('传入 showTotal 时手机分页首屏带上总条数', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptivePagination
            pageSize={10}
            total={35}
            showTotal={(total) => `共 ${total} 条`}
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('共 35 条');
  });

  test('传入 showSizeChanger 时手机分页首屏带上每页条数', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptivePagination pageSize={10} total={86} showSizeChanger />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('10 条/页');
  });

  test('传入 showQuickJumper 时手机分页首屏带上跳页输入框', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptivePagination
            defaultCurrent={2}
            pageSize={10}
            total={86}
            showQuickJumper
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('aria-label="跳至"');
    expect(html).toContain('value="2"');
    expect(html).toContain('antd-ui-adaptive-pagination-mobile-slash');
    expect(html).toContain('>9<');
    expect(html).toContain('.antd-ui-adaptive-pagination-mobile-page input');
    expect(html).toContain('font: inherit');
  });
});
