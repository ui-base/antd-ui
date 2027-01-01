import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test } from 'vitest';
import { AdaptiveTable } from '../src/index';

type Row = {
  key: string;
  name: string;
  status: string;
  amount: string;
  time: string;
  action: string;
};

const columns = [
  { title: '名称', dataIndex: 'name', width: 96 },
  { title: '状态', dataIndex: 'status', width: 120 },
  { title: '金额', dataIndex: 'amount', width: 120 },
  { title: '时间', dataIndex: 'time', width: 160 },
  { title: '操作', dataIndex: 'action', width: 88 },
];

const dataSource: Row[] = [
  {
    key: '1',
    name: '订单 A',
    status: '待支付',
    amount: '128.00',
    time: '2026-12-31 12:00',
    action: '查看',
  },
];

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

function headerCells(container: HTMLElement) {
  return Array.from(container.querySelectorAll('thead th'));
}

describe('AdaptiveTable', () => {
  test('PC 保持普通表格，不按 mobileXScroll 固定列', () => {
    const { container } = render(
      <Wrapper>
        <AdaptiveTable
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          mobileXScroll={[1, 3]}
        />
      </Wrapper>,
    );

    expect(screen.getByText('订单 A')).toBeInTheDocument();
    expect(container.querySelector('.antd-ui-adaptive-table-mobile')).toBeNull();
    expect(container.querySelector('.ant-table-cell-fix-start')).toBeNull();
    expect(container.querySelector('.ant-table-cell-fix-end')).toBeNull();
    expect(container.querySelector('.ant-table-scroll-horizontal')).toBeNull();
  });

  test('手机上传入区间后左右列固定，中间列可横滑', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          mobileXScroll={[1, 3]}
        />
      </Wrapper>,
    );

    expect(container.querySelector('.antd-ui-adaptive-table-mobile')).not.toBeNull();
    const headers = headerCells(container);
    expect(headers[0]?.className).toContain('ant-table-cell-fix-start');
    expect(headers[1]?.className).not.toContain('ant-table-cell-fix');
    expect(headers[3]?.className).not.toContain('ant-table-cell-fix');
    expect(headers[4]?.className).toContain('ant-table-cell-fix-end');
    expect(container.querySelector('.ant-table-content, .ant-table-body')).not.toBeNull();
  });

  test('手机上不传区间时不自动固定业务列', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable columns={columns} dataSource={dataSource} pagination={false} />
      </Wrapper>,
    );

    expect(container.querySelector('.antd-ui-adaptive-table-mobile')).not.toBeNull();
    expect(container.querySelector('.ant-table-cell-fix-start')).toBeNull();
    expect(container.querySelector('.ant-table-cell-fix-end')).toBeNull();
  });

  test('打开 rowDrag 后出现拖动手柄', () => {
    render(
      <Wrapper>
        <AdaptiveTable
          rowDrag
          columns={columns}
          dataSource={dataSource}
          pagination={false}
        />
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '拖动排序' })).toBeInTheDocument();
  });

  test('rowDrag.disabled 时手柄不可用', () => {
    render(
      <Wrapper>
        <AdaptiveTable
          rowDrag={{ disabled: true }}
          columns={columns}
          dataSource={dataSource}
          pagination={false}
        />
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '拖动排序' })).toBeDisabled();
  });

  test('手机上勾选列钉在左侧', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          rowSelection={{}}
          mobileXScroll={[1, 3]}
        />
      </Wrapper>,
    );

    const selection = container.querySelector('th.ant-table-selection-column');
    expect(selection?.className).toContain('ant-table-cell-fix-start');
  });

  test('手机上拖动手柄列钉在左侧', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable
          rowDrag
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          mobileXScroll={[1, 3]}
        />
      </Wrapper>,
    );

    const handleHeader = container.querySelector('th.antd-ui-adaptive-table-drag-col');
    expect(handleHeader?.className).toContain('ant-table-cell-fix-start');
  });

  test('传入 sticky 后表头使用粘性定位', () => {
    const { container } = render(
      <Wrapper>
        <AdaptiveTable
          sticky
          columns={columns}
          dataSource={dataSource}
          pagination={false}
        />
      </Wrapper>,
    );

    const stickyHeader = container.querySelector('.ant-table-sticky-holder');
    expect(stickyHeader).not.toBeNull();
    expect(stickyHeader?.textContent).toContain('名称');
    expect(container.querySelector('.ant-table-scroll-horizontal')).not.toBeNull();
    expect(container.querySelector('.ant-table-body')).not.toBeNull();
  });

  test('sticky 时可渲染固定在底部的汇总行', () => {
    const { container } = render(
      <Wrapper>
        <AdaptiveTable
          sticky
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          summary={() => (
            <AdaptiveTable.Summary fixed>
              <AdaptiveTable.Summary.Row>
                <AdaptiveTable.Summary.Cell index={0}>合计</AdaptiveTable.Summary.Cell>
                <AdaptiveTable.Summary.Cell index={1} colSpan={4}>
                  1 笔
                </AdaptiveTable.Summary.Cell>
              </AdaptiveTable.Summary.Row>
            </AdaptiveTable.Summary>
          )}
        />
      </Wrapper>,
    );

    expect(container.querySelector('div.ant-table-summary')?.textContent).toContain(
      '合计',
    );
  });

  test('手机上传入 sticky 后仍保留左右固定列', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable
          sticky
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          mobileXScroll={[1, 3]}
        />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-table-sticky-holder')).not.toBeNull();
    const headers = headerCells(container);
    expect(headers[0]?.className).toContain('ant-table-cell-fix-start');
    expect(headers[4]?.className).toContain('ant-table-cell-fix-end');
  });

  test('电脑上分页默认在表格下方中间', () => {
    const rows = Array.from({ length: 12 }, (_, index) => ({
      ...dataSource[0]!,
      key: String(index + 1),
      name: `订单 ${index + 1}`,
    }));
    const { container } = render(
      <Wrapper>
        <AdaptiveTable columns={columns} dataSource={rows} />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-table-pagination-center')).not.toBeNull();
  });

  test('手机上分页位置跟随 placement', () => {
    const rows = Array.from({ length: 12 }, (_, index) => ({
      ...dataSource[0]!,
      key: String(index + 1),
      name: `订单 ${index + 1}`,
    }));
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable
          columns={columns}
          dataSource={rows}
          pagination={{ placement: ['bottomEnd'] }}
        />
      </Wrapper>,
    );

    expect(
      container.querySelector('.antd-ui-adaptive-pagination-mobile-end'),
    ).not.toBeNull();
  });

  test('手机上分页改用简化分页条', async () => {
    const user = userEvent.setup();
    const rows = Array.from({ length: 12 }, (_, index) => ({
      ...dataSource[0]!,
      key: String(index + 1),
      name: `订单 ${index + 1}`,
    }));
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTable columns={columns} dataSource={rows} />
      </Wrapper>,
    );

    expect(screen.getByText('订单 1')).toBeInTheDocument();
    expect(screen.queryByText('订单 11')).toBeNull();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    const pager = container.querySelector('.antd-ui-adaptive-pagination-mobile');
    expect(pager).not.toBeNull();
    await user.click(
      within(pager as HTMLElement).getByRole('button', { name: '下一页' }),
    );
    expect(screen.getByText('订单 11')).toBeInTheDocument();
    expect(screen.queryByText('订单 1')).toBeNull();
  });

  test('手机上传入 showQuickJumper 后可用输入框跳页', async () => {
    const user = userEvent.setup();
    const rows = Array.from({ length: 24 }, (_, index) => ({
      ...dataSource[0]!,
      key: String(index + 1),
      name: `订单 ${index + 1}`,
    }));
    render(
      <Wrapper isMobile>
        <AdaptiveTable
          columns={columns}
          dataSource={rows}
          pagination={{ showQuickJumper: true }}
        />
      </Wrapper>,
    );

    const input = screen.getByRole('textbox', { name: '跳至' });
    await user.clear(input);
    await user.type(input, '3');
    await user.keyboard('{Enter}');
    expect(screen.getByText('订单 21')).toBeInTheDocument();
    expect(screen.queryByText('订单 1')).toBeNull();
  });
});
