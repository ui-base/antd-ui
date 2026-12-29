---
'@antd-ui/config-provider': minor
---

新增 `amount` 参数，用于共享金额换算配置。嵌套 `ConfigProvider` 时继承外层的 `isMobile`、`language`、`fallbackLanguage`，并合并 `components` 与 `amount`。
