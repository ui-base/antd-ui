# @antd-ui/adaptive-tabs

标签页。电脑上与 antd `Tabs` 用法相同。手机上标签更好点，内容区可以左右滑动切换。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-tabs @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`，否则组件判断不了当前是电脑还是手机。

## 最小示例

```tsx
import { AdaptiveTabs } from '@antd-ui/adaptive-tabs';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AdaptiveTabs
        items={[
          { key: 'apple', label: '苹果', children: '这里是苹果的内容' },
          { key: 'banana', label: '香蕉', children: '这里是香蕉的内容' },
          { key: 'grape', label: '葡萄', children: '这里是葡萄的内容' },
        ]}
      />
    </ConfigProvider>
  );
}
```

页面上会看到三个标签，默认显示「苹果」的内容。点「香蕉」后，下方换成香蕉。手机上标签栏铺满宽度，在内容区域左右滑动也可以切换。标签较多时，手机上可以左右滑动标签栏；点某个标签后，这个标签会滚到栏的中间。

## 常见用法

### 受控切换

```tsx
import { AdaptiveTabs } from '@antd-ui/adaptive-tabs';
import { useState } from 'react';

export function Demo() {
  const [activeKey, setActiveKey] = useState('apple');

  return (
    <AdaptiveTabs
      activeKey={activeKey}
      onChange={setActiveKey}
      items={[
        { key: 'apple', label: '苹果', children: '这里是苹果的内容' },
        { key: 'banana', label: '香蕉', children: '这里是香蕉的内容' },
      ]}
    />
  );
}
```

### 卡片样式

```tsx
<AdaptiveTabs
  type="card"
  items={[
    { key: 'apple', label: '苹果', children: '这里是苹果的内容' },
    { key: 'banana', label: '香蕉', children: '这里是香蕉的内容' },
  ]}
/>
```

### 标签放在左侧

```tsx
<AdaptiveTabs
  tabPlacement="start"
  items={[
    { key: 'apple', label: '苹果', children: '这里是苹果的内容' },
    { key: 'banana', label: '香蕉', children: '这里是香蕉的内容' },
  ]}
/>
```

### 关闭手机上的左右滑动

内容区本身也要左右滑动时：

```tsx
<AdaptiveTabs
  swipeable={false}
  items={[
    { key: 'apple', label: '苹果', children: '这里是苹果的内容' },
    { key: 'banana', label: '香蕉', children: '这里是香蕉的内容' },
  ]}
/>
```

内容里如果有一块可以左右滚动的区域，手指在那一块上滑动时，会先滚动那一块。

### 标签较多

标签栏放不下时，电脑上用更多菜单，手机上左右滑动标签栏。点某个标签后，这个标签会滚到栏的中间。

```tsx
<AdaptiveTabs
  items={Array.from({ length: 12 }, (_, index) => ({
    key: `city-${index + 1}`,
    label: `城市 ${index + 1}`,
    children: `这里是城市 ${index + 1} 的内容`,
  }))}
/>
```

页面上会先看到前面几个城市。点「城市 4」后，下方换成城市 4 的内容。手机上「城市 4」会滚到标签栏中间，后面的城市可以左右滑动标签栏。电脑上点右侧更多按钮，也能选到后面的城市。

## 常用参数

`items`、`activeKey`、`defaultActiveKey`、`onChange`、`type`、`tabPlacement` 与 antd `Tabs` 一致。

| 参数        | 说明                           | 默认值               |
| ----------- | ------------------------------ | -------------------- |
| `swipeable` | 手机上是否允许左右滑动切换标签 | 手机开启，电脑不启用 |

没传 `activeKey` 和 `defaultActiveKey` 时，默认选中第一个标签。
