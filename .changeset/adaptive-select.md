---
'@antd-ui/adaptive-select': minor
---

新增响应式选择器。PC 端保持 antd 下拉，选中项右侧显示打勾；H5 端改为底部抽屉和选项列表，选中项右侧同样显示打勾。默认 maxWidth 为 100%，避免窄容器溢出。打勾图标使用 `@ant-design/icons`，并作为对等依赖。搜索过滤列表选项。选项行高按触控加大，列表最高 50dvh。H5 抽屉配置通过 `mobileDrawer` 传入，未传标题时使用 `placeholder`。确认层复用 AdaptiveSelectOverlay，最高 70dvh 且包含标题栏。H5 列表里已选中的项按下时保持选中底色。支持 SSR。
