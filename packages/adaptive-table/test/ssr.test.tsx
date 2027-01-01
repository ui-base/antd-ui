/** @vitest-environment node */

import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AdaptiveTable } from '../src/index';
import { ensureAdaptiveTableStyles } from '../src/styles';

const columns = [
  { title: '名称', dataIndex: 'name', width: 96 },
  { title: '状态', dataIndex: 'status', width: 120 },
  { title: '金额', dataIndex: 'amount', width: 120 },
  { title: '时间', dataIndex: 'time', width: 160 },
  { title: '操作', dataIndex: 'action', width: 88 },
];

const dataSource = [
  {
    key: '1',
    name: '订单 A',
    status: '待支付',
    amount: '128.00',
    time: '2026-12-31 12:00',
    action: '查看',
  },
];

describe('SSR', () => {
  test('无 DOM 时可渲染手机表格，并带上横滑样式', () => {
    expect(typeof document).toBe('undefined');

    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptiveTable
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            mobileXScroll={[1, 3]}
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('ant-table');
    expect(html).toContain('antd-ui-adaptive-table');
    expect(html).toContain('antd-ui-adaptive-table-mobile');
    expect(html).toContain('.antd-ui-adaptive-table');
    expect(html).toContain('min-width: 100%');
    expect(html).toContain('订单 A');
    expect(html).toContain('名称');
    expect(html).toContain('操作');
    expect(html).toContain('ant-table-cell-fix-start');
    expect(html).toContain('ant-table-cell-fix-end');
    expect(() => ensureAdaptiveTableStyles()).not.toThrow();
  });

  test('无 DOM 时可渲染拖动手柄，并输出当前语言文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile language="ja-JP">
          <AdaptiveTable
            rowDrag
            columns={columns}
            dataSource={dataSource}
            pagination={false}
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-adaptive-table-drag-handle');
    expect(html).toContain('ドラッグして並べ替え');
    expect(html).toContain('.antd-ui-adaptive-table-drag-handle');
  });

  test('无 DOM 时可渲染 sticky 表头，并输出表头文案', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptiveTable
            sticky
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            mobileXScroll={[1, 3]}
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-adaptive-table-wrap');
    expect(html).toContain('ant-table-sticky-holder');
    expect(html).toContain('名称');
    expect(html).toContain('订单 A');
    expect(html).toContain('ant-table-cell-fix-start');
    expect(html).toContain('ant-table-cell-fix-end');
    expect(html).toContain('.antd-ui-adaptive-table-wrap');
  });

  test('手机上默认分页首屏输出简化分页条文案', () => {
    const rows = Array.from({ length: 12 }, (_, index) => ({
      ...dataSource[0]!,
      key: String(index + 1),
      name: `订单 ${index + 1}`,
    }));
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider isMobile>
          <AdaptiveTable columns={columns} dataSource={rows} />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('antd-ui-adaptive-pagination-mobile');
    expect(html).toContain('上一页');
    expect(html).toContain('下一页');
    expect(html).toContain('1 / 2');
    expect(html).toContain('订单 1');
    expect(html).toContain(
      '.antd-ui-adaptive-table-wrap .antd-ui-adaptive-table-mobile .ant-table-pagination',
    );
  });

  test('电脑上 sticky 表头首屏也带上横向滚动，避免表身单独撑开', () => {
    const html = renderToString(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider>
          <AdaptiveTable
            sticky
            columns={columns}
            dataSource={dataSource}
            pagination={false}
          />
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(html).toContain('ant-table-sticky-holder');
    expect(html).toContain('ant-table-scroll-horizontal');
    expect(html).toContain('ant-table-body');
    expect(html).toContain('overflow-x:auto');
    expect(html).toContain('名称');
    expect(html).toContain('订单 A');
  });
});
