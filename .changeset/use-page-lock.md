---
'@antd-ui/use-page-lock': minor
---

新增 `@antd-ui/use-page-lock`，弹层统一改用它锁定背景页面滚动。锁定时只拦截触摸滚动，不再修改 `body` 的定位，修复 iOS 上打开弹层后遮罩盖不满、Safari 工具栏被重新展开的问题。
