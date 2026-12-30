---
'@antd-ui/use-notice': minor
---

实现响应式 `alert`、`confirm`、`toast` 与 `notification`，自动适配 PC 与 H5。

端类型与语言读取 `@antd-ui/config-provider`。按钮文案以 `zh-CN` 为母本，中英同步提供，其余语言按需加载；可用 `texts` 或单次调用覆盖。

外观默认跟随 antd token，可通过 ConfigProvider、`useNotice` 与单次调用覆盖 `className`、`classNames` 与 `styles`，语义节点对齐 antd。H5 toast 图标使用 `@ant-design/icons`，并作为对等依赖。

支持 SSR：Hook 可在服务端调用，命令式反馈在客户端触发。

用法改为只包裹 `@antd-ui/config-provider`，通过其 `locale` 与 `theme` 配置语言和主题。

`toast` 与 `notification` 的 `duration` 单位为毫秒。toast 默认 1500，notification 默认 3000。H5 下 notification 贴近顶部展示，并避开安全区。

`confirm` 支持 `danger`。开启后 PC 确认按钮为红色，H5 确认文字为红色。

`alert` 与 `confirm` 打开期间锁住页面滚动，关闭后恢复。
