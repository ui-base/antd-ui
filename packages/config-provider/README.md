# @antd-ui/config-provider

共享配置 Provider，透传 antd `ConfigProvider` 的参数，并全局提供 `isMobile`、`language` 与 `fallbackLanguage`，供其它组件和钩子读取。项目只需包裹这一层。未配置动画时长时，会把默认值加快到 `0.05s / 0.1s / 0.15s`（antd 默认是 `0.1s / 0.2s / 0.3s`）；已经写下的 `motionDurationFast` / `motionDurationMid` / `motionDurationSlow`、`motionUnit`、`motionBase` 或 `motion: false` 会保留。未配置 `theme.components.Button.iconGap` 时，按钮图标与文字的间距默认为 `4`（antd 默认是 `8`）。H5 时会把 antd 默认字号调到 `16`、控件高度调到 `40`，让按钮和正文在真机上保持可读、可点，不必在每个组件里单独放大。客户端挂载后还会把当前正文字号写到 `html`：PC 默认 `14px`，H5 为 `16px`；PC 若配置了 `theme.token.fontSize` 或外层 antd 主题字号，则跟随该值。业务文字可用 `rem`，`1rem` 等于当前端正文。H5 时会在 `html` 挂上 `antd-ui-mobile`，业务可用 `html.antd-ui-mobile` 写移动端样式。同时启用触屏反馈：去掉 hover 粘滞和点击水波纹，按下反馈接近 antd-mobile。桌面端仍保留 antd 原有 hover 与水波纹。焦点 `outline` 会全局去掉，包括键盘焦点框。

未传 `isMobile` 时，按视口宽度自动判断；未传 `language` 时，依次跟随 `locale`、外层 antd locale、浏览器语言，最终回退 `fallbackLanguage`（默认 `zh-CN`）。语言码使用与 antd locale 对齐的 BCP 47 闭集（如 `zh-CN`、`en-US`、`ja-JP`）。`zh_CN`、`zh-cn`、`ZH_CN` 等横线 / 下划线 / 大小写写法，以及 antd 的 `by`、`tk_TK`、`uz-latn` 会归一到规范码。无法识别时使用 `fallbackLanguage`。

---

## 1. 安装

```bash
pnpm add @antd-ui/config-provider antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import {
  ConfigProvider,
  useConfig,
  useIsMobile,
  useLanguage,
} from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';

function Demo() {
  const { isMobile, language } = useConfig();
  const mobile = useIsMobile();
  const lang = useLanguage();

  return (
    <span>
      {isMobile || mobile ? 'H5' : 'PC'} / {language || lang}
    </span>
  );
}

export function AppDemo({ children }: { children?: React.ReactNode }) {
  return (
    <ConfigProvider locale={zhCN} theme={{ token: { colorInfo: '#1677ff' } }}>
      <Demo />
      {children}
    </ConfigProvider>
  );
}
```

也可以显式覆盖：

```tsx
<ConfigProvider
  isMobile
  language="en-US"
  fallbackLanguage="zh-CN"
  mobileBreakpoint={768}
  locale={zhCN}
  theme={{ token: { motionDurationSlow: '0.2s' } }}
>
  {children}
</ConfigProvider>
```

主题色、圆角、字号和动画时长都通过 `theme` 配置。若要关闭动画，设置 `theme.token.motion = false`。H5 会覆盖 `fontSize` 与 `controlHeight`，并自动启用触屏反馈，不必再单独包裹其它组件。仍可放在外层 antd `ConfigProvider` 内部，外层已配置的 locale、字号与动画时长会继续生效。业务样式可用 `rem` 跟随根字号，例如正文 `1rem`、说明 `0.875rem`。组件局部样式可通过 `components` 下发：

```tsx
<ConfigProvider components={{ notice: { className: 'notice-local' } }}>
  {children}
</ConfigProvider>
```

`@antd-ui/amount-input` 的换算配置可通过 `amount` 统一下发。嵌套 `ConfigProvider` 时，内层继承外层的 `isMobile`、`language`、`fallbackLanguage`，`components` 和 `amount` 会合并，内层优先。内层传了 `locale` 或 `mobileBreakpoint` 时，按内层的设置重新判断。

触屏反馈、`html` 上的 `antd-ui-mobile` 和根字号只由最外层 `ConfigProvider` 决定。内层单独修改 `isMobile` 或字号时，只影响该子树内的组件。

不需要触屏反馈时，在最外层设置 `touchFeedback={false}`。关闭后不再注入全局触屏样式（包括去掉焦点框）、改写 `:hover` 和关闭水波纹；`antd-ui-mobile`、根字号和 H5 尺寸仍然生效。内层传入 `touchFeedback` 会被忽略。

```tsx
<ConfigProvider language="zh-CN" amount={{ scale: 100, currency: 'USD' }}>
  <ConfigProvider amount={{ currency: 'CNY', rate: 7.2 }}>{children}</ConfigProvider>
</ConfigProvider>
```

---

## 3. API

### `ConfigProvider`

除下表参数外，其余参数与 antd `ConfigProvider` 相同，例如 `locale`、`theme`、`componentSize`、`getPopupContainer`。

| 参数               | 说明                                                   | 默认值                                                       |
| ------------------ | ------------------------------------------------------ | ------------------------------------------------------------ |
| `isMobile`         | 是否移动端                                             | 视口宽度小于 `mobileBreakpoint` 时为 `true`                  |
| `language`         | BCP 47 语言码，如 `zh-CN`、`en-US`                     | 跟随 `locale`，再跟随浏览器语言，最终回退 `fallbackLanguage` |
| `fallbackLanguage` | 无法识别当前语言时使用的回退语言                       | `zh-CN`                                                      |
| `mobileBreakpoint` | 移动端断点，单位 px                                    | `768`                                                        |
| `components`       | 组件局部样式配置                                       | -                                                            |
| `amount`           | 金额换算配置：`scale`、`rate`、`precision`、`currency` | -                                                            |
| `children`         | 子节点                                                 | -                                                            |

`ConfigProvider.ConfigContext`、`ConfigProvider.config`、`ConfigProvider.useConfig` 与 antd 一致。

### Hooks

| Hook            | 说明                                                                |
| --------------- | ------------------------------------------------------------------- |
| `useConfig()`   | 返回 `{ isMobile, language, fallbackLanguage, components, amount }` |
| `useIsMobile()` | 返回当前是否为移动端                                                |
| `useLanguage()` | 返回当前语言                                                        |

未包裹 `ConfigProvider` 时，这些 Hook 仍会自动判断，便于单独使用。

支持 SSR。服务端读不到视口和浏览器语言：未传 `isMobile` 时按 PC 输出，未传 `language` 且没有 locale 时回退 `fallbackLanguage`，水合后再按视口和 `navigator.language` 更新。若要首屏就准确，请显式传入 `isMobile` 与 `language`。antd 各组件的 `:hover` 会在样式写入前改写；客户端挂载后还会监听 `head` 里 `<style>` 的新增和内容变化，覆盖 SSR 之后继续插入的样式。`antd-ui-mobile`、根字号和事件监听在客户端挂载后生效。`zh-CN` / `en-US` / `en-GB` 可直接渲染；其它语言请在服务端渲染前调用 `ensureI18nLanguage`。

H5 启用触屏反馈后会：

- 去掉点击水波纹
- 让 `:hover` 只在非触屏模式生效，触屏下改到未禁用元素的按下态；antd 样式在写入前改写，其它插入 `head` 的 `<style>` 由监听补齐
- 去掉系统点击高亮。样式由运行时插入，并写到 H5 下的每个节点；同时提供 `transparent` 与全透明色，兼容新旧 iOS
- 去掉焦点 `outline`，包括键盘焦点框
- 按钮按下时叠加浅色遮罩，链接按下时降低透明度

其它组件包的文案按约定组织：`src/i18n/locales/zh-cn.ts` 为母本，`en-us.ts` 同步打进主包，其余语言 `export default` 并由 `createI18n` + `loadI18nLocale` 懒加载。`en-GB` 复用英文包。语言包文件名来自闭集，源码读同级 `locales/*.ts`，发布产物读 `locales/*.js`。构建时会把每个语言包展开成字面量路径的 `import()`，Vite、webpack 等打包工具可以直接按需拆分，使用方无需额外配置。

i18n 运行时使用 `@i18nx/react`。`createI18n` 返回 `I18n` 实例；`ConfigProvider` 会先 `ensureI18nLanguage`，再写入 `I18n.Context`。组件内可用 `useTranslate(i18n)` 或 `<i18n.Translate path="ok" />` 读取文案。语言包用 `I18n.define` / `I18n.satisfies(zh).define` 定义。

---

## 4. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
