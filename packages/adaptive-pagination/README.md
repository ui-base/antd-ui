# @antd-ui/adaptive-pagination

分页。电脑上与 antd `Pagination` 用法相同，默认居中。手机上只留左右箭头和当前页，长按箭头可看上一页、下一页。传入 `showQuickJumper` 时，当前页变成输入框，可以跳页。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-pagination @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`，否则组件判断不了当前是电脑还是手机。

## 最小示例

```tsx
import { AdaptivePagination } from '@antd-ui/adaptive-pagination';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

export function Demo() {
  const [current, setCurrent] = useState(1);

  return (
    <ConfigProvider locale={zhCN}>
      <AdaptivePagination
        current={current}
        pageSize={10}
        total={86}
        onChange={setCurrent}
      />
    </ConfigProvider>
  );
}
```

页面上会看到居中的分页。电脑上是 antd 原来的页码。窗口收到手机宽度后，变成左右箭头和 `1 / 9`。点右侧箭头后，页码变成 `2 / 9`。长按箭头会出现「上一页」或「下一页」，这次长按不会翻页。

## 常见用法

### 受控翻页

```tsx
import { AdaptivePagination } from '@antd-ui/adaptive-pagination';
import { useState } from 'react';

export function Demo() {
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <AdaptivePagination
      current={current}
      pageSize={pageSize}
      total={86}
      showSizeChanger
      onChange={(page, size) => {
        setCurrent(page);
        setPageSize(size);
      }}
    />
  );
}
```

`onChange` 的第一个参数是页码，第二个是每页条数。改每页条数时，页码会回到第 1 页。

### 跳页

```tsx
<AdaptivePagination total={86} showQuickJumper />
```

电脑上分页右侧会出现跳页输入框。手机上中间的当前页变成输入框，后面仍是 `/ 9`。输入页码后按回车，或点到别处，就会跳到那一页。输入超过总页数时，会收到最后一页。

### 对齐

```tsx
<AdaptivePagination total={86} align="end" />
```

不传 `align` 时，电脑和手机都居中。传入 `start`、`center`、`end` 后，两端都按这个位置排。

电脑和手机要用不同位置时，用 `useIsMobile` 自己传：

```tsx
import { AdaptivePagination } from '@antd-ui/adaptive-pagination';
import { useIsMobile } from '@antd-ui/config-provider';

export function Demo() {
  const isMobile = useIsMobile();

  return <AdaptivePagination total={86} align={isMobile ? 'center' : 'end'} />;
}
```

外面要先包好 `ConfigProvider`。电脑上分页靠右，窗口收到手机宽度后改成居中。

### 自定义总条数

```tsx
<AdaptivePagination total={86} showTotal={(total) => `共 ${total} 条记录`} />
```

电脑上按 antd 原来的方式显示。手机上也会显示这段文字。不传 `showTotal` 时，两端都不显示总条数。

### 放在表格下面

表格自己带分页时，继续用表格的 `pagination`。单独做列表、卡片流时，再放这个分页：

```tsx
<AdaptivePagination
  current={current}
  pageSize={pageSize}
  total={total}
  onChange={(page, size) => {
    setCurrent(page);
    setPageSize(size);
  }}
/>
```

[`@antd-ui/adaptive-table`](../adaptive-table) 在手机上会自动换成这套分页，不用再手动放一次。

## 常用参数

参数与 antd `Pagination` 一致，例如 `current`、`pageSize`、`total`、`onChange`、`showSizeChanger`、`showQuickJumper`、`showTotal`、`hideOnSinglePage`、`disabled`、`align`。

| 参数               | 说明                                                       | 默认值   |
| ------------------ | ---------------------------------------------------------- | -------- |
| `pageSize`         | 每页条数                                                   | `10`     |
| `align`            | 分页条位置。电脑和手机都生效                               | `center` |
| `showSizeChanger`  | 是否显示每页条数。不传时，总数超过 50 才显示               | 不传     |
| `showQuickJumper`  | 是否显示跳页。电脑上出现在分页右侧；手机上当前页变成输入框 | `false`  |
| `hideOnSinglePage` | 只有一页时是否隐藏                                         | `false`  |
| `showTotal`        | 总条数文案。不传时不显示                                   | 不传     |

电脑上仍显示页码、跳转和每页条数选择。手机上不铺开全部页码，只留左右箭头和当前页。两端默认都居中，传入 `align` 后一起改。两端要对齐方式不一样时，用 `useIsMobile` 分别传入。长按箭头可看上一页、下一页。`simple`、`itemRender` 只在电脑上生效。
