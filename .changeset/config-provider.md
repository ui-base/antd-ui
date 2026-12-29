---
'@antd-ui/config-provider': minor
---

实现共享配置 Provider：全局提供 `isMobile`、`language` 与 `fallbackLanguage`，并导出 `useConfig`、`useIsMobile`、`useLanguage`。无法识别当前语言时回退 `fallbackLanguage`，默认 `zh-CN`。

语言码对齐 antd locale 的 BCP 47 闭集，支持横线、下划线、大小写及 antd 别名。`ConfigProvider` 通过 `@i18nx/react` 加载语言并写入上下文；同时提供 `createI18n`、`loadI18nLocale`，中英同步打进主包，其余语言按文件懒加载。

支持通过 `components.notice` 下发反馈组件的 `className`、`classNames` 与 `styles`。

支持 SSR：服务端回退到稳定的 `isMobile` / `language`，同步语言可直接输出对应文案。

H5 时全局把 antd `fontSize` 调到 16、`controlHeight` 调到 40，按钮和正文不再依赖各组件单独放大。同时启用触屏反馈：去掉 hover 粘滞、点击水波纹和系统点击高亮，按下反馈接近 antd-mobile。点击高亮样式由运行时插入，并写到每个节点。焦点 `outline` 会全局去掉，包括键盘焦点框。全部 antd 组件的 `:hover` 在样式写入前改写，触屏下改到 `:active`。客户端挂载后监听 `head` 中 `<style>` 的变化，SSR 之后继续插入的样式也会改写 `:hover`。已选中的按钮和选项按下时保持原样，不再降低透明度。

`ConfigProvider` 透传 antd `ConfigProvider` 的参数，项目只需包裹一层。未配置动画时长时，默认加快为 `0.05s / 0.1s / 0.15s`；已经写下的时长、`motionUnit`、`motionBase` 或 `motion: false` 会保留。

客户端挂载后把当前正文字号写到 `html`：PC 默认 `14px`，H5 为 `16px`。PC 若配置了主题字号则跟随该值。业务文字可用 `rem`，`1rem` 等于当前端正文。

H5 时在 `html` 挂上 `antd-ui-mobile`，业务可用该 class 写移动端样式。
