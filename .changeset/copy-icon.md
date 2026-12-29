---
'@antd-ui/copy-icon': minor
---

新增基于 Typography 的复制图标。默认显示复制图标，默认浅灰色，悬停或按下时变为正文色，也可传入 Button 等自定义 children 作为触发器。内部用 span 包住触发节点，再套 adaptive-tooltip。tooltip 默认打开，可通过 tooltip 关闭。复制成功后打勾、tooltip 与 H5 toast 的展示时长由 duration 统一控制，单位毫秒，默认 800。H5 默认长按出 tooltip，复制成功后仍 toast，也可通过 mobile 选择只 toast、只长按或按下。支持 SSR。
