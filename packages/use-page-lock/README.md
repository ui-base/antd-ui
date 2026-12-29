# @antd-ui/use-page-lock

弹层滚动锁定 Hook。打开时拦截会带动背景页面的单指滑动，弹层内还能继续滚动的区域照常滚动。

给 `@antd-ui/adaptive-modal`、`@antd-ui/adaptive-select-overlay`、`@antd-ui/use-notice` 这类弹层组件复用。

支持 SSR：模块顶层和渲染阶段不访问 `window` / `document`，锁定在客户端挂载后生效。

---

## 1. 安装

```bash
pnpm add @antd-ui/use-page-lock react
```

对等依赖：`react`。

---

## 2. 用法

```tsx
import { usePageLock } from '@antd-ui/use-page-lock';
import { Drawer } from 'antd';

export function Demo(props: { open: boolean; onClose: () => void }) {
  usePageLock(props.open);

  return (
    <Drawer open={props.open} placement="bottom" onClose={props.onClose}>
      弹层内容
    </Drawer>
  );
}
```

`usePageLock(open)` 在 `open` 为 `true` 时锁定，变为 `false` 或组件卸载时恢复。多层弹层叠加时，等最后一层关闭再恢复。

iOS 在浏览器工具栏收起后，只给 `body` 设置 `overflow: hidden` 拦不住触摸滚动，所以这里直接拦截触摸事件。它不修改 `body` 的定位和样式，避免 iOS 上遮罩盖不满、Safari 重新展开已收起的工具栏。

弹层内需要滚动的区域，设置 `overflow: auto` 或 `scroll` 即可。查找范围到最外层的 `position: fixed` 元素为止，弹层挂在页面的滚动容器里时也不会带动背景。双指缩放、页面放大后的平移、原生滑块和文字选择手柄的拖动不受影响。这个 Hook 只处理触摸滚动，鼠标滚轮仍由 antd 自带的滚动锁处理。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
