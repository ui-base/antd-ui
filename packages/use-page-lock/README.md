# @antd-ui/use-page-lock

打开弹层时锁住背后页面的滑动。弹层里面还能滚动的内容，仍然可以滑。支持 SSR。

本仓库的弹窗、选择器、提示框已经带了这个能力，不用再单独接。只有自己做弹层、并且打开后背景页还会跟着滑时，才需要用这个 Hook。

## 安装

```bash
pnpm add @antd-ui/use-page-lock
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

用在控制弹层开关的组件里。打开时传入 `true`，关闭时传入 `false`。不需要包 `ConfigProvider`。

## 最小示例

```tsx
import { usePageLock } from '@antd-ui/use-page-lock';
import { Button, Drawer } from 'antd';
import { useState } from 'react';

export function Demo() {
  const [open, setOpen] = useState(false);
  usePageLock(open);

  return (
    <>
      <Button onClick={() => setOpen(true)}>打开抽屉</Button>
      <Drawer open={open} placement="bottom" onClose={() => setOpen(false)}>
        <p>抽屉内容</p>
        <p>这里可以放很长的内容。</p>
      </Drawer>
    </>
  );
}
```

打开抽屉后，在抽屉外面滑动，背后的页面不应跟着动。关掉后恢复正常滑动。

## 常见用法

### 弹层里有很长的列表

给要滚动的区域加上滚动：

```tsx
<div style={{ maxHeight: 240, overflow: 'auto' }}>
  {list.map((item) => (
    <p key={item.id}>{item.name}</p>
  ))}
</div>
```

手指在这块区域里滑动时，列表会滚动。

### 一层上面再开一层

每一层都调用一次 `usePageLock(open)`。最后一层关掉后，背景页才会恢复滑动。

```tsx
function Demo() {
  const [firstOpen, setFirstOpen] = useState(false);
  const [secondOpen, setSecondOpen] = useState(false);

  usePageLock(firstOpen);
  usePageLock(secondOpen);

  return (
    <>
      <Button onClick={() => setFirstOpen(true)}>打开第一层</Button>
      <Drawer open={firstOpen} onClose={() => setFirstOpen(false)}>
        <Button onClick={() => setSecondOpen(true)}>打开第二层</Button>
        <Drawer open={secondOpen} onClose={() => setSecondOpen(false)}>
          第二层内容
        </Drawer>
      </Drawer>
    </>
  );
}
```

## 用法说明

| 传入值  | 效果                   |
| ------- | ---------------------- |
| `true`  | 锁住背景页面的触摸滑动 |
| `false` | 恢复背景页面滑动       |

组件卸载时也会恢复。这个 Hook 处理手指滑动；电脑上的鼠标滚轮仍由弹层组件自己处理。
