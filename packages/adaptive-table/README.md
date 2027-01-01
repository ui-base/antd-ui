# @antd-ui/adaptive-table

表格。电脑上与 antd `Table` 用法相同。手机上自动出现横向滚动；需要时可以用 `mobileXScroll` 钉住左右列，中间列跟着剩余宽度伸缩。打开 `rowDrag` 后，可以拖动手柄调整行顺序。传入 `sticky` 后，表头会贴在最近一层滚动容器的顶部。分页默认在表格下方中间。手机上分页只留左右箭头和当前页，长按箭头可看上一页、下一页。传入 `pagination={{ showQuickJumper: true }}` 时，手机上当前页变成输入框，可以跳页。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-table @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`，否则组件判断不了当前是电脑还是手机。

## 最小示例

```tsx
import { AdaptiveTable } from '@antd-ui/adaptive-table';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';

const columns = [
  { title: '名称', dataIndex: 'name' },
  { title: '状态', dataIndex: 'status' },
  { title: '金额', dataIndex: 'amount' },
];

const dataSource = [
  { key: '1', name: '订单 A', status: '待支付', amount: '128.00' },
  { key: '2', name: '订单 B', status: '已完成', amount: '64.00' },
];

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AdaptiveTable columns={columns} dataSource={dataSource} />
    </ConfigProvider>
  );
}
```

页面上会看到两行订单。电脑上列会尽量铺开。窗口收到手机宽度后，列不再被挤扁，表格内部可以左右滑动。

## 常见用法

### 手机上钉住左右列

后台列表常见写法是左边留名称，右边留操作，中间几列横滑：

```tsx
<AdaptiveTable
  columns={[
    { title: '名称', dataIndex: 'name', width: 96 },
    { title: '状态', dataIndex: 'status' },
    { title: '金额', dataIndex: 'amount' },
    { title: '时间', dataIndex: 'time' },
    { title: '操作', dataIndex: 'action', width: 88 },
  ]}
  dataSource={dataSource}
  mobileXScroll={[1, 3]}
/>
```

`[1, 3]` 表示第 1 到第 3 列滑动，下标从 0 开始，两端都包含。上面这组列在手机上是：名称钉在左边，操作钉在右边，状态、金额、时间在中间滑动。中间列可以不写 `width`，空位够时会跟着变宽，列多了就在中间区域里滑。

不传 `mobileXScroll` 时，整张表一起横滑，不会按区间钉列。列上自己写了 `fixed` 的，仍然按 antd 原来的方式固定。

### 勾选行

```tsx
<AdaptiveTable
  rowSelection={{}}
  columns={columns}
  dataSource={dataSource}
  mobileXScroll={[1, 3]}
/>
```

手机上勾选列钉在左侧，不计入 `mobileXScroll` 的下标。

### 拖动行排序

```tsx
import { AdaptiveTable } from '@antd-ui/adaptive-table';
import { useState } from 'react';

export function Demo() {
  const [dataSource, setDataSource] = useState([
    { key: '1', name: '订单 A', status: '待支付', amount: '128.00' },
    { key: '2', name: '订单 B', status: '已完成', amount: '64.00' },
  ]);

  return (
    <AdaptiveTable
      rowDrag
      columns={columns}
      dataSource={dataSource}
      onRowDragEnd={setDataSource}
    />
  );
}
```

打开后，每行左侧会出现拖动手柄。按住手柄上下拖，松手后 `onRowDragEnd` 会拿到排好序的新数组，把它写回 `dataSource` 即可。只有手柄能拖，行里的按钮和勾选不受影响。手机上也可以拖，表格其余区域仍可左右滑动。

需要改手柄列宽度、标题，或禁止某些行拖动时：

```tsx
<AdaptiveTable
  rowDrag={{
    columnWidth: 64,
    columnTitle: '排序',
    disabled: (record) => record.status === '已完成',
  }}
  columns={columns}
  dataSource={dataSource}
  onRowDragEnd={setDataSource}
/>
```

本地分页时，按整份 `dataSource` 换位。服务端分页时，`dataSource` 通常只有当前页，拖动只改这一页的顺序。

### 表头贴在容器顶部

列表比较长、需要滚动才能看完时，打开 `sticky`。页面往下滚，表头会留在窗口顶部。列比容器宽时，表格在内部左右滑动，表头和表身一起动。如果汇总行也固定在顶部或底部，汇总行会一起滑：

```tsx
<AdaptiveTable sticky columns={columns} dataSource={dataSource} />
```

后台常见布局是外层不滚、中间内容区自己滚。这时同样只传 `sticky`，表头会贴在这块内容区顶部：

```tsx
<div style={{ height: 360, overflow: 'auto' }}>
  <AdaptiveTable sticky columns={columns} dataSource={dataSource} />
</div>
```

在这个盒子里往下滚，表头会贴在盒子顶部。容器顶部如果还有固定栏，用 `offsetHeader` 把表头往下错开，单位是像素：

```tsx
<div style={{ height: 360, overflow: 'auto' }}>
  <div style={{ position: 'sticky', top: 0, height: 48 }}>筛选栏</div>
  <AdaptiveTable
    sticky={{ offsetHeader: 48 }}
    columns={columns}
    dataSource={dataSource}
  />
</div>
```

如果要指定别的滚动节点，再传 `getContainer`。表格和滚动容器之间，中间层不要再套会滚动或裁切的容器，否则表头粘不住。

### 继续使用原来的分页、排序

`pagination`、`columns[].sorter`、`rowKey` 这些与 antd `Table` 相同。电脑上分页仍是 antd 原来的页码，默认在表格下方中间。手机上会换成左右箭头和当前页：

```tsx
<AdaptiveTable
  columns={[
    { title: '名称', dataIndex: 'name', width: 96 },
    { title: '金额', dataIndex: 'amount', sorter: (a, b) => a.amount - b.amount },
    { title: '操作', dataIndex: 'action', width: 88 },
  ]}
  dataSource={dataSource}
  mobileXScroll={[1, 1]}
/>
```

数据超过一页时，表格下面会出现分页，默认居中。手机上点右侧箭头即可翻页。长按箭头会出现「上一页」或「下一页」，这次长按不会翻页。要跳页时传 `pagination={{ showQuickJumper: true }}`，手机上当前页会变成输入框。不想分页时传 `pagination={false}`。要改位置时传 `pagination={{ placement: ['bottomEnd'] }}`，电脑和手机都会靠右。电脑和手机要用不同位置时，用 `useIsMobile` 分别传入 `pagination.align` 或 `placement`。

## 常用参数

`columns`、`dataSource`、`pagination`、`rowSelection`、`scroll`、`sticky`、`rowKey` 与 antd `Table` 一致。

| 参数            | 说明                                                                                                      | 默认值  |
| --------------- | --------------------------------------------------------------------------------------------------------- | ------- |
| `mobileXScroll` | 手机上中间可横滑的列区间，`[start, end]`，下标从 0 开始且两端包含                                         | 不传    |
| `rowDrag`       | 打开拖动行排序。`true` 使用默认手柄列，也可传入配置对象                                                   | `false` |
| `onRowDragEnd`  | 拖动结束且位置变化时触发，第一个参数是排好序的新数组                                                      | 不传    |
| `sticky`        | 表头贴在最近一层滚动容器顶部。列比较宽时，表头和表身一起横向滚动。可传 `true`，或带 `offsetHeader` 的对象 | 不传    |

`rowDrag` 为对象时可以写这些字段：

| 字段          | 说明                                    | 默认值               |
| ------------- | --------------------------------------- | -------------------- |
| `columnWidth` | 手柄列宽度                              | 电脑 `48`，手机 `56` |
| `columnTitle` | 手柄列标题                              | 不显示文字           |
| `disabled`    | `true` 时整表不能拖；传入函数时按行判断 | `false`              |
| `handleLabel` | 手柄的无障碍名称                        | 跟随当前语言         |

电脑上忽略 `mobileXScroll`，继续使用 `scroll` 和列上的 `fixed`。

`mobileXScroll` 按下标对应 `columns`。勾选列、展开列、拖动手柄列不计入。隐藏列不计入。分组表头按最里层的列计算。左右固定列如果没写 `width`，会按 `120` 占位；中间滑动列可以不写宽度。

拖动排序需要稳定的 `rowKey`。没传时与 antd 一样，默认读每行的 `key`。
