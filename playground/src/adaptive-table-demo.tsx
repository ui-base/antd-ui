import { AdaptiveTable } from '@antd-ui/adaptive-table';
import { ScrollView } from '@antd-ui/scrollview';
import { Button, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';

type OrderRow = {
  key: string;
  name: string;
  status: string;
  amount: string;
  time: string;
  owner: string;
  action: string;
};

const columns = [
  { title: '名称', dataIndex: 'name', width: 96 },
  { title: '状态', dataIndex: 'status', width: 120 },
  { title: '金额', dataIndex: 'amount', width: 120 },
  { title: '时间', dataIndex: 'time', width: 180 },
  { title: '负责人', dataIndex: 'owner', width: 120 },
  {
    title: '操作',
    dataIndex: 'action',
    width: 88,
    render: (value: string) => <Button type="link">{value}</Button>,
  },
];

const initialData: OrderRow[] = [
  {
    key: '1',
    name: '订单 A',
    status: '待支付',
    amount: '128.00',
    time: '2026-12-31 12:00',
    owner: '陈晨',
    action: '查看',
  },
  {
    key: '2',
    name: '订单 B',
    status: '已完成',
    amount: '64.00',
    time: '2026-12-30 09:20',
    owner: '李雷',
    action: '查看',
  },
  {
    key: '3',
    name: '订单 C',
    status: '配送中',
    amount: '256.00',
    time: '2026-12-29 18:45',
    owner: '韩梅梅',
    action: '查看',
  },
];

const stickyData: OrderRow[] = Array.from({ length: 24 }, (_, index) => {
  const seed = initialData[index % initialData.length]!;
  return {
    ...seed,
    key: String(index + 1),
    name: `订单 ${index + 1}`,
  };
});

/** 演示 AdaptiveTable 在 PC / H5 下的横滑、左右固定列、拖动行排序和表头 sticky。 */
export const AdaptiveTableDemo: FC = () => {
  const [dragRows, setDragRows] = useState(initialData);

  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        电脑上与 antd Table 相同。切到 H5 后表格内部可左右滑动；`mobileXScroll`
        会钉住左右列，中间列跟着剩余宽度伸缩。打开 `rowDrag` 后可拖动手柄调整行顺序。 传入
        `sticky`
        后，表头会贴在最近一层滚动容器顶部。列比较宽时，表头、汇总行和表身一起左右滑动。
        电脑上分页可以跳页。手机上分页只留左右箭头和当前页，长按箭头可看上一页、下一页。
        传入 `showQuickJumper` 后，手机上当前页变成输入框，可以跳页。
      </Typography.Text>
      <Space orientation="vertical" size="small" style={{ width: '100%' }}>
        <Typography.Text strong>表头贴在页面顶部</Typography.Text>
        <Typography.Text type="secondary">
          页面往下滚，这张表的表头会留在窗口顶部。列比较宽时，左右滑动表头、汇总行和表身一起动。
        </Typography.Text>
        <AdaptiveTable
          sticky
          columns={columns}
          dataSource={stickyData}
          pagination={false}
          mobileXScroll={[1, 4]}
          summary={() => (
            <AdaptiveTable.Summary fixed>
              <AdaptiveTable.Summary.Row>
                <AdaptiveTable.Summary.Cell index={0}>合计</AdaptiveTable.Summary.Cell>
                <AdaptiveTable.Summary.Cell index={1} colSpan={4}>
                  24 笔
                </AdaptiveTable.Summary.Cell>
                <AdaptiveTable.Summary.Cell index={5}> </AdaptiveTable.Summary.Cell>
              </AdaptiveTable.Summary.Row>
            </AdaptiveTable.Summary>
          )}
        />
      </Space>
      <Space orientation="vertical" size="small" style={{ width: '100%' }}>
        <Typography.Text strong>分页</Typography.Text>
        <Typography.Text type="secondary">
          超过一页时表格下面出现分页。电脑上可以跳页。手机上点「下一页」翻页，也可以在中间输入页码后回车跳转。
        </Typography.Text>
        <AdaptiveTable
          columns={columns}
          dataSource={stickyData}
          mobileXScroll={[1, 4]}
          pagination={{ showQuickJumper: true }}
        />
      </Space>
      <Space orientation="vertical" size="small" style={{ width: '100%' }}>
        <Typography.Text strong>钉住名称和操作</Typography.Text>
        <Typography.Text type="secondary">
          `mobileXScroll=[1, 4]`，名称在左，操作在右，中间四列横滑。
        </Typography.Text>
        <AdaptiveTable
          rowSelection={{}}
          columns={columns}
          dataSource={initialData}
          pagination={false}
          mobileXScroll={[1, 4]}
        />
      </Space>
      <Space orientation="vertical" size="small" style={{ width: '100%' }}>
        <Typography.Text strong>整表横滑</Typography.Text>
        <Typography.Text type="secondary">
          不传 `mobileXScroll` 时，手机上整张表一起滑动。
        </Typography.Text>
        <AdaptiveTable columns={columns} dataSource={initialData} pagination={false} />
      </Space>
      <Space orientation="vertical" size="small" style={{ width: '100%' }}>
        <Typography.Text strong>拖动行排序</Typography.Text>
        <Typography.Text type="secondary">
          按住左侧手柄上下拖。已完成的行不能拖。当前顺序：
          {dragRows.map((row) => row.name).join('、')}
        </Typography.Text>
        <AdaptiveTable
          rowDrag={{ disabled: (record) => record.status === '已完成' }}
          columns={columns}
          dataSource={dragRows}
          pagination={false}
          mobileXScroll={[1, 4]}
          onRowDragEnd={setDragRows}
        />
      </Space>
      <Space orientation="vertical" size="small" style={{ width: '100%' }}>
        <Typography.Text strong>表头贴在容器顶部</Typography.Text>
        <Typography.Text type="secondary">
          在下面这个盒子里往下滚，表头会留在盒子顶部。滚页面时，整块盒子会一起移动。手机上仍可左右滑动。
        </Typography.Text>
        <ScrollView
          height={280}
          style={{ border: '1px solid var(--ant-color-border, #d9d9d9)' }}
        >
          <AdaptiveTable
            sticky
            columns={columns}
            dataSource={stickyData}
            pagination={false}
            mobileXScroll={[1, 4]}
          />
        </ScrollView>
      </Space>
    </Space>
  );
};
