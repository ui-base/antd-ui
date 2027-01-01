# @antd-ui/scrollview

滚动视图。把内容包进去就能用，高度可以跟着内容和外层容器变。电脑上会换成自定义滚动条；手机和平板上就是一块普通 `div`，继续用系统原来的滚动。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/scrollview @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`：

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';
import type { ReactNode } from 'react';

export function AppRoot(props: { children: ReactNode }) {
  return <ConfigProvider>{props.children}</ConfigProvider>;
}
```

## 最小示例

```tsx
import { ScrollView } from '@antd-ui/scrollview';
import { ConfigProvider } from '@antd-ui/config-provider';

const items = Array.from({ length: 20 }, (_, index) => `第 ${index + 1} 行`);

export function Demo() {
  return (
    <ConfigProvider>
      <ScrollView maxHeight={240}>
        {items.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </ScrollView>
    </ConfigProvider>
  );
}
```

页面上会出现一块最高 240 像素的区域。内容少于这个高度时，区域跟着内容变矮，没有滚动条。内容再多时，可以上下滚动。电脑上滚动条与原生滚动条保持一致：原生一直显示时这里也一直显示，原生滚动时才出现时这里也等鼠标移进或滚动再显示。手机或平板上打开时，看到的是系统原来的滚动条，直接滑动即可。

## 常见用法

### 跟着父容器高度变

外层先给出高度，再让滚动区域铺满。外层高度改了，里面也会跟着变。

```tsx
import { ScrollView } from '@antd-ui/scrollview';

export function Demo() {
  return (
    <div style={{ height: 320 }}>
      <ScrollView style={{ height: '100%' }}>
        {Array.from({ length: 30 }, (_, index) => (
          <p key={index}>第 {index + 1} 行</p>
        ))}
      </ScrollView>
    </div>
  );
}
```

### 放进上下布局，吃掉剩余高度

```tsx
import { ScrollView } from '@antd-ui/scrollview';

export function Demo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
      <div>标题</div>
      <ScrollView style={{ flex: 1 }}>
        {Array.from({ length: 30 }, (_, index) => (
          <p key={index}>第 {index + 1} 行</p>
        ))}
      </ScrollView>
    </div>
  );
}
```

标题下面会占满剩下的高度，超出后滚动。

### 横向滚动

内容和普通 `div` 一样，里面的元素比容器宽时就会左右滚。

```tsx
import { ScrollView } from '@antd-ui/scrollview';

export function Demo() {
  return (
    <ScrollView>
      <div style={{ display: 'flex', width: 'max-content', gap: 8 }}>
        {Array.from({ length: 20 }, (_, index) => (
          <div key={index} style={{ width: 96, height: 64, background: '#f5f5f5' }}>
            {index + 1}
          </div>
        ))}
      </div>
    </ScrollView>
  );
}
```

### 滚动条怎么显示

电脑上有三种写法。手机和平板上这项不起作用，继续用系统原来的滚动条。

`'system'` 是默认值。与原生滚动条保持一致：原生滚动条一直显示时，内容超出后右侧滚动条一直显示；原生滚动条滚动时才出现时，鼠标移进这块区域或正在滚动时才出现，停下后收起。改系统滚动条设置后，用这个值的区域会跟着变。

`'always'` 不看系统怎么设。内容超出后滚动条一直显示，方便看到能滚，也方便拖。

```tsx
<ScrollView maxHeight={240} showScrollbar="always">
  {children}
</ScrollView>
```

`'overlay'` 也不看系统怎么设。鼠标移进区域或正在滚动时显示，离开后收起。平时看不到滚动条，需要时再出现。

```tsx
<ScrollView maxHeight={240} showScrollbar="overlay">
  {children}
</ScrollView>
```

整个项目都改成某一种时，在 `ConfigProvider` 上配：

```tsx
<ConfigProvider components={{ ScrollView: { showScrollbar: 'overlay' } }}>
  {children}
</ConfigProvider>
```

某一处要改回与原生滚动条保持一致时，再给它传 `showScrollbar="system"`。

### 统一滚动条粗细和颜色

```tsx
<ConfigProvider
  components={{
    ScrollView: { thickness: 10, thumbColor: 'rgba(0, 0, 0, 0.35)' },
  }}
>
  {children}
</ConfigProvider>
```

`thickness` 是轨道粗细，默认 8。`thumbColor` 是滑块颜色。悬停和拖动要分开时，再传 `thumbHoverColor`、`thumbActiveColor`。圆角用 `thumbRadius`。某一处要单独改，仍可用 `styles.thumb`。

## 常用参数

| 参数            | 说明                                                                                                 | 默认值     |
| --------------- | ---------------------------------------------------------------------------------------------------- | ---------- |
| `height`        | 固定高度。数字按像素                                                                                 | -          |
| `maxHeight`     | 最大高度。内容较少时跟着内容变矮                                                                     | -          |
| `showScrollbar` | `'system'` 与原生滚动条保持一致；`'always'` 超出后一直显示；`'overlay'` 移入或滚动时显示，离开后收起 | `'system'` |
| `onScroll`      | 内容滚动时调用                                                                                       | -          |
| `className`     | 根节点额外 class                                                                                     | -          |
| `style`         | 根节点额外 style，也可直接写 `height`、`flex`                                                        | -          |

高度也可以不传 `height` / `maxHeight`，改在 `style` 或外层布局里限制，效果和给普通 `div` 设滚动一样。
