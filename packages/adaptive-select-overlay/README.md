# @antd-ui/adaptive-select-overlay

手机上从底部滑出的确认面板，顶部有「取消」、标题和「确定」。支持 SSR。

本仓库的选择器、日期选择已经带了这个面板。自己做「先挑选、再确认」的手机交互时再用它。

## 安装

```bash
pnpm add @antd-ui/adaptive-select-overlay
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

打开和关闭由你自己控制。不强制要求 `ConfigProvider`。

底部按钮要避开屏幕底边横条时，把 `index.html` 的 viewport 改成：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

## 最小示例

```tsx
import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';
import { Button } from 'antd';
import { useState } from 'react';

export function Demo() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState('苹果');

  return (
    <>
      <Button onClick={() => setOpen(true)}>当前：{picked}</Button>
      <AdaptiveSelectOverlay
        open={open}
        title="选择水果"
        onClose={() => setOpen(false)}
        onOk={() => {
          setPicked('香蕉');
          setOpen(false);
        }}
      >
        <p>这里放你的选项列表。</p>
        <p>点确定后，按钮文字会变成「当前：香蕉」。</p>
      </AdaptiveSelectOverlay>
    </>
  );
}
```

点按钮后底部滑出面板。点「取消」或空白处关闭，按钮文字不变。再打开并点「确定」，按钮文字变成「当前：香蕉」。打开期间，背后的页面不会跟着滑动。

## 常见用法

### 改按钮文字和高度

```tsx
<AdaptiveSelectOverlay
  open={open}
  title="选择城市"
  okText="就这个"
  cancelText="先不选"
  maxHeight="50dvh"
  onClose={() => setOpen(false)}
  onOk={() => setOpen(false)}
>
  选项列表
</AdaptiveSelectOverlay>
```

### 点空白处不关闭

```tsx
<AdaptiveSelectOverlay
  open={open}
  title="请完成选择"
  mask={{ closable: false }}
  onClose={() => setOpen(false)}
  onOk={() => setOpen(false)}
>
  选项列表
</AdaptiveSelectOverlay>
```

这时只能点「取消」或「确定」关闭。

### 未选完时禁用确定

```tsx
<AdaptiveSelectOverlay
  open={open}
  title="选择水果"
  okDisabled={!selected}
  onClose={() => setOpen(false)}
  onOk={() => setOpen(false)}
>
  选项列表
</AdaptiveSelectOverlay>
```

## 常用参数

| 参数         | 说明                                     | 默认值       |
| ------------ | ---------------------------------------- | ------------ |
| `open`       | 是否打开                                 | -            |
| `title`      | 顶部标题                                 | -            |
| `okText`     | 确定按钮文字                             | 跟随语言     |
| `cancelText` | 取消按钮文字                             | 跟随语言     |
| `maxHeight`  | 面板最大高度，含标题栏                   | `70dvh`      |
| `mask`       | 蒙层。点空白处是否关闭写 `mask.closable` | 点空白处关闭 |
| `okDisabled` | 是否禁用确定按钮                         | `false`      |
| `onClose`    | 点取消或关闭时调用                       | -            |
| `onOk`       | 点确定时调用                             | -            |
| `children`   | 面板中间的内容                           | -            |
