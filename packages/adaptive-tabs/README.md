# @antd-ui/adaptive-tabs

响应式标签页。PC 端普通模式标签之间不留间隙、改由 padding 拉开，卡片模式仍用 antd 默认样式；H5 端顶部 / 底部标签栏铺满宽度，标签之间不留间隙、改由 padding 拉开，并加大触控区域。溢出菜单改为点击展开，内容区可左右滑动切换。`tabPlacement` 仍按传入值放置。

跟随 `@antd-ui/config-provider` 的 `isMobile`。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-tabs @antd-ui/config-provider antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 内使用。

---

## 2. 用法

```tsx
import { AdaptiveTabs } from '@antd-ui/adaptive-tabs';
import { ConfigProvider } from '@antd-ui/config-provider';

export function Demo() {
  return (
    <ConfigProvider>
      <AdaptiveTabs
        items={[
          { key: 'apple', label: '苹果', children: '苹果内容' },
          { key: 'banana', label: '香蕉', children: '香蕉内容' },
        ]}
      />
    </ConfigProvider>
  );
}
```

`items`、`activeKey`、`onChange`、`type`、`tabPlacement` 与 antd `Tabs` 一致。未传 `activeKey` / `defaultActiveKey` 时，PC 与 antd 一样选中第一个标签。PC 与 H5 的普通模式都会去掉标签之间的默认间隙，间距改由左右 padding 提供；`type="card"` 仍保留卡片间隙。H5 顶部 / 底部标签栏宽度为 100%，标签均分剩余空间。标签过多时，H5 可左右滑动标签栏；桌面窄屏仍可用更多菜单，且默认改为点击打开。`swipeable` 默认在 H5 开启；内容区里如果有可横向滚动的区域，会优先滚动该区域。嵌套标签页时，内容区滑动只切换当前这一层。可用 `className` / `classNames` / `styles` 覆盖。

关闭滑动：

```tsx
<AdaptiveTabs swipeable={false} items={items} />
```

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
