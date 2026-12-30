# @antd-ui/adaptive-select

响应式选择器。PC 端使用 antd `Select` 下拉；H5 端改为底部抽屉和选项列表。PC 下拉与 H5 列表的选中项右侧都显示打勾。列表配色和选中态对齐 Select 下拉；选项行高按触控加大。H5 列表里已选中的项保持选中底色，按下时不再切换成 hover 反馈。搜索会过滤列表选项。列表最高 `50dvh`，超出后在列表内滚动。

跟随 `@antd-ui/config-provider` 的 `isMobile`。支持 SSR：服务端按 PC 选择器输出，抽屉在客户端打开后挂载。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-select @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@ant-design/icons`、`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { ConfigProvider } from '@antd-ui/config-provider';

export function Demo() {
  return (
    <ConfigProvider>
      <AdaptiveSelect
        mobileDrawer={{ title: '选择语言' }}
        style={{ width: 240 }}
        options={[
          { value: 'zh-CN', label: '中文' },
          { value: 'en-US', label: 'English' },
        ]}
      />
    </ConfigProvider>
  );
}
```

`options`、`value`、`onChange`、`mode`、`showSearch` 与 antd `Select` 一致。默认 `maxWidth: 100%`，避免窄容器里把输入框撑出父元素；可通过 `style` 覆盖。H5 抽屉配置放在 `mobileDrawer`：标题用 `title`，未传时使用 `placeholder`；确定 / 取消文字默认读取 antd locale，也可通过 `okText`、`cancelText` 覆盖。抽屉最高高度包含标题栏，默认 `70dvh`，可通过 `maxHeight` 覆盖，并且不会超过 `100dvh - safe-area-inset-top`。抽屉底部会留出 `safe-area-inset-bottom`；有安全区时不再叠加列表原来的底边距。页面需设置 `viewport-fit=cover` 才能读到这块区域。PC 端忽略 `mobileDrawer`。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
