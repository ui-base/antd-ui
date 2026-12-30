# @antd-ui/adaptive-date-picker

响应式日期时间选择。PC 端保持 antd `DatePicker` / `TimePicker` 面板；H5 端改为底部抽屉，抽屉内使用铺满宽度的日历和时间列。选择过程先改草稿，点确定后提交。`RangePicker` 在窄屏下把双月改成上下排列。

覆盖日期、时间、日期时间、区间，以及周 / 月 / 季 / 年。跟随 `@antd-ui/config-provider` 的 `isMobile`。支持 SSR：服务端按 PC 选择器输出，抽屉在客户端打开后挂载。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-date-picker @antd-ui/config-provider antd dayjs react react-dom
```

对等依赖：`antd`、`dayjs`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { AdaptiveDatePicker, AdaptiveTimePicker } from '@antd-ui/adaptive-date-picker';
import { ConfigProvider } from '@antd-ui/config-provider';

export function Demo() {
  return (
    <ConfigProvider>
      <AdaptiveDatePicker mobileDrawer={{ title: '选择日期' }} />
      <AdaptiveDatePicker showTime mobileDrawer={{ title: '选择日期时间' }} />
      <AdaptiveDatePicker.RangePicker mobileDrawer={{ title: '选择区间' }} />
      <AdaptiveDatePicker.MonthPicker mobileDrawer={{ title: '选择月份' }} />
      <AdaptiveTimePicker mobileDrawer={{ title: '选择时间' }} />
      <AdaptiveTimePicker.RangePicker mobileDrawer={{ title: '选择时间区间' }} />
    </ConfigProvider>
  );
}
```

`value`、`onChange`、`picker`、`showTime`、`disabledDate` 与 antd 一致。H5 抽屉配置放在 `mobileDrawer`：标题用 `title`，确定 / 取消文字默认读取 antd locale，也可通过 `okText`、`cancelText` 覆盖。抽屉最高高度包含标题栏，默认 `100dvh`，可通过 `maxHeight` 覆盖，并且不会超过 `100dvh - safe-area-inset-top`。抽屉底部会留出 `safe-area-inset-bottom`；有安全区时不再叠加底栏原来的底边距。页面需设置 `viewport-fit=cover` 才能读到这块区域。PC 端忽略 `mobileDrawer`。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
