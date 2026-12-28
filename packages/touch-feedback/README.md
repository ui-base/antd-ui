# @antd-ui/touch-feedback

antd 触屏交互。移动端去掉 hover 粘滞和点击水波纹，按下反馈接近 antd-mobile。桌面端仍保留 antd 原有 hover 与水波纹。

跟随 `@antd-ui/config-provider` 的 `isMobile`。建议放在该 Provider 内部，并包住全部 antd 组件。支持 SSR：antd 各组件的 `:hover` 会在样式写入前改写；触屏下这些反馈改到未禁用元素的 `:active`，触屏 class 和事件监听在客户端挂载后生效。

---

## 1. 安装

```bash
pnpm add @antd-ui/touch-feedback @antd-ui/config-provider antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';
import { TouchFeedback } from '@antd-ui/touch-feedback';
import { App, ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';

export function AppDemo({ children }: { children?: React.ReactNode }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider>
        <TouchFeedback>
          <App>{children}</App>
        </TouchFeedback>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}
```

启用后会：

- 去掉点击水波纹
- 让全部 antd 组件的 `:hover` 只在非触屏模式生效，触屏下改到未禁用元素的按下态
- 去掉系统点击高亮
- 按钮按下时叠加浅色遮罩，链接按下时降低透明度

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
