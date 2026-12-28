---
'@antd-ui/config-provider': minor
---

实现共享配置 Provider：全局提供 `isMobile` 与 `language`，并导出 `useConfig`、`useIsMobile`、`useLanguage`。

语言码对齐 antd locale 的 BCP 47 闭集，支持横线、下划线、大小写及 antd 别名。`ConfigProvider` 通过 `@i18nx/react` 加载语言并写入上下文；同时提供 `createI18n`、`loadI18nLocale`，中英同步打进主包，其余语言按文件懒加载。

支持通过 `components.notice` 下发反馈组件的 `className`、`classNames` 与 `styles`。

支持 SSR：服务端回退到稳定的 `isMobile` / `language`，同步语言可直接输出对应文案。
