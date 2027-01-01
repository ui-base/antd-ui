# @antd-ui/config-provider

给项目提供一份共享配置。包上之后，其它 `@antd-ui/*` 组件能知道当前是电脑还是手机、当前用哪种语言。项目里包一次就行。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

打开入口文件，常见的是 `src/main.tsx`、`src/App.tsx`。如果已经在用 antd 的 `ConfigProvider`，换成下面这个，原来的 `locale`、`theme` 可以继续写。

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { ReactNode } from 'react';

export function AppRoot(props: { children: ReactNode }) {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>{props.children}</AntdApp>
    </ConfigProvider>
  );
}
```

入口里这样包住页面：

```tsx
import { createRoot } from 'react-dom/client';
import { AppRoot } from './AppRoot';
import { Page } from './Page';

createRoot(document.getElementById('root')!).render(
  <AppRoot>
    <Page />
  </AppRoot>,
);
```

刷新后，原来的页面应能正常显示。页面文字会按 antd 组件同样的方式做平滑，`p` 默认不再带外边距。在手机或平板上打开时，按钮和文字会比电脑上大一些。后面用到提示、复制、上传时，需要外面这层 antd `App`。

## 最小示例

```tsx
import { ConfigProvider, useConfig } from '@antd-ui/config-provider';
import { App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';

function Status() {
  const { isMobile, language } = useConfig();

  return (
    <p>
      当前是{isMobile ? '手机' : '电脑'}，语言是 {language}
    </p>
  );
}

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <Status />
      </AntdApp>
    </ConfigProvider>
  );
}
```

电脑上会看到「当前是电脑」。用手机或平板打开，会看到「当前是手机」。

## 常见用法

### 指定电脑或手机

默认按浏览器 User-Agent 判断，手机和平板当作手机。要固定时直接传：

```tsx
<ConfigProvider isMobile locale={zhCN}>
  {children}
</ConfigProvider>
```

`isMobile` 为 `true` 按手机显示，为 `false` 按电脑显示。

### 切换语言

```tsx
import enUS from 'antd/locale/en_US';

<ConfigProvider locale={enUS} language="en-US">
  {children}
</ConfigProvider>;
```

`zh-CN`、`zh_CN`、`zh-cn` 会识别成同一种语言。识别不了，或当前语言没有对应文案时，用 `fallbackLanguage`，默认 `zh-CN`。

### 改主题

写法与 antd 相同：

```tsx
<ConfigProvider
  locale={zhCN}
  theme={{ token: { colorPrimary: '#1677ff', borderRadius: 8 } }}
>
  {children}
</ConfigProvider>
```

关掉动画：

```tsx
<ConfigProvider theme={{ token: { motion: false } }}>{children}</ConfigProvider>
```

### 给金额组件统一单位和币种

```tsx
<ConfigProvider amount={{ scale: 100, currency: 'CNY' }}>{children}</ConfigProvider>
```

某个页面要换币种时再包一层，没写的项沿用外层：

```tsx
<ConfigProvider amount={{ scale: 100, currency: 'USD' }}>
  <ConfigProvider amount={{ currency: 'CNY', rate: 7.2 }}>{children}</ConfigProvider>
</ConfigProvider>
```

### 统一滚动条外观

`@antd-ui/scrollview` 在电脑上默认 `'system'`：与原生滚动条保持一致。`'always'` 超出后一直显示。`'overlay'` 移入或滚动时显示，离开后收起，不跟随原生滚动条。要固定显示方式，或改粗细、颜色：

```tsx
<ConfigProvider
  components={{
    ScrollView: {
      showScrollbar: 'always',
      thickness: 10,
      thumbColor: 'rgba(0, 0, 0, 0.35)',
    },
  }}
>
  {children}
</ConfigProvider>
```

`thumbHoverColor`、`thumbActiveColor` 分别是悬停和拖动时的滑块颜色。只传 `thumbColor` 时，这两种状态也用 `thumbColor`。`thumbRadius` 是滑块圆角。

某个页面要单独改时再包一层，没写的项沿用外层。单个 `ScrollView` 上的 `showScrollbar` 优先于这里。

### 在组件里读取配置

```tsx
import { useConfig, useIsMobile, useLanguage } from '@antd-ui/config-provider';

function Demo() {
  const { isMobile, language } = useConfig();
  const mobile = useIsMobile();
  const lang = useLanguage();

  return (
    <span>
      {isMobile || mobile ? '手机' : '电脑'} / {language || lang}
    </span>
  );
}
```

没包 `ConfigProvider` 时，这几个方法也会自己判断，方便单独试。正式项目仍建议在最外层包上。

### 写手机样式

手机模式下，页面会带上 `antd-ui-mobile`：

```css
html.antd-ui-mobile .page-title {
  font-size: 1.125rem;
}
```

业务文字可以用 `rem`，`1rem` 等于当前端的正文字号。

### 关闭触屏反馈

手机上默认会去掉悬停粘滞和点击波纹，按下时有反馈。不需要时在最外层关掉：

```tsx
<ConfigProvider touchFeedback={false}>{children}</ConfigProvider>
```

这个开关只在最外层生效。

### SSR

可以在 Next.js 这类项目里用。首屏会带上当前语言和端类型的结构、样式。希望按真实设备显示时，把请求头里的 User-Agent 传进去，并传入 `language`：

```tsx
<ConfigProvider
  userAgent={request.headers.get('user-agent') ?? ''}
  language="zh-CN"
  locale={zhCN}
>
  {children}
</ConfigProvider>
```

也可以直接传 `isMobile`。传入 `language` 后，本仓库组件的内置文案在服务端就会按该语言输出。antd 组件的文案仍跟随传入的 `locale`。不传 `isMobile` 和 `userAgent` 时，服务端先按电脑输出，到手机上水合后会再切到手机布局。

## 常用参数

其余参数与 antd `ConfigProvider` 相同，例如 `locale`、`theme`、`componentSize`。

| 参数               | 说明                         | 默认值                      |
| ------------------ | ---------------------------- | --------------------------- |
| `isMobile`         | 是否按手机显示               | 按 User-Agent 判断          |
| `userAgent`        | 用来判断移动端的 User-Agent  | 当前浏览器 UA               |
| `language`         | 语言，如 `zh-CN`、`en-US`    | 跟随 `locale`，再跟随浏览器 |
| `fallbackLanguage` | 语言识别失败或缺少文案时使用 | `zh-CN`                     |
| `touchFeedback`    | 是否启用手机触屏反馈         | `true`                      |
| `amount`           | 金额单位、汇率、小数位、币种 | -                           |
| `components`       | 个别组件的默认配置           | -                           |

手机模式下，默认字号是 `16`，按钮高度是 `40`。电脑模式保持 antd 原来的尺寸。
