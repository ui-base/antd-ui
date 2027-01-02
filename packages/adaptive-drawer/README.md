# @antd-ui/adaptive-drawer

抽屉。用法与 antd `Drawer` 相同，可以从上、右、下、左四个方向滑出。标题在左，关闭按钮在右，与弹窗一致。打开后背后的页面不会跟着滑动，面板会按滑出方向避开刘海和底部横条。支持 SSR。

本仓库的弹窗、选择器已经带了这层抽屉。自己做侧栏、筛选或底部面板时再用它。

## 安装

```bash
pnpm add @antd-ui/adaptive-drawer @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。

面板要避开屏幕边缘时，把 `index.html` 的 viewport 改成：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

## 最小示例

```tsx
import { AdaptiveDrawer } from '@antd-ui/adaptive-drawer';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Button } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

export function Demo() {
  const [open, setOpen] = useState(false);

  return (
    <ConfigProvider locale={zhCN}>
      <Button onClick={() => setOpen(true)}>打开</Button>
      <AdaptiveDrawer open={open} title="详情" onClose={() => setOpen(false)}>
        在这里查看内容
      </AdaptiveDrawer>
    </ConfigProvider>
  );
}
```

点「打开」后，抽屉从右侧滑出。标题在左，关闭按钮在右上角。打开期间，背后的页面不会跟着滑动。关掉后恢复正常滑动。

## 常见用法

### 从底部滑出

```tsx
<AdaptiveDrawer
  open={open}
  title="筛选"
  placement="bottom"
  size="auto"
  maxHeight="70dvh"
  onClose={() => setOpen(false)}
>
  筛选条件
</AdaptiveDrawer>
```

`placement` 还可以写成 `top`、`left`、`right`。未传时与 antd 相同，从右侧滑出。`size="auto"` 时高度跟着内容变。`maxHeight` 只在顶部或底部滑出时生效。

### 内容很长

```tsx
<AdaptiveDrawer
  open={open}
  title="服务协议"
  placement="bottom"
  size="auto"
  maxHeight="85dvh"
  onClose={() => setOpen(false)}
>
  {paragraphs.map((text) => (
    <p key={text}>{text}</p>
  ))}
</AdaptiveDrawer>
```

内容超出高度后，标题留在原位，中间可以滚动，滚动条也会出现。

### 点空白处不关闭

```tsx
<AdaptiveDrawer
  open={open}
  title="请先完成填写"
  mask={{ closable: false }}
  onClose={() => setOpen(false)}
>
  内容
</AdaptiveDrawer>
```

## 常用参数

其余参数与 antd `Drawer` 相同。

| 参数        | 说明                                                                   | 默认值    |
| ----------- | ---------------------------------------------------------------------- | --------- |
| `open`      | 是否打开                                                               | `false`   |
| `title`     | 标题                                                                   | -         |
| `placement` | 滑出方向：`top`、`right`、`bottom`、`left`                             | `right`   |
| `onClose`   | 点关闭或空白处时调用                                                   | -         |
| `size`      | 左右滑出时是宽度，上下滑出时是高度。`auto` 时跟着内容变                | 跟随 antd |
| `maxHeight` | 顶部或底部滑出时的最大高度                                             | -         |
| `closable`  | 关闭按钮。默认在右上角；改回左侧写 `closable={{ placement: 'start' }}` | 右上角    |
| `mask`      | 蒙层。点空白处是否关闭写 `mask.closable`                               | 跟随 antd |
