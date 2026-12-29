---
'@antd-ui/adaptive-select-overlay': minor
---

新增 H5 选择确认层，提供取消 / 标题 / 确定工具栏、安全区和页面滚动锁定，供选择器与日期选择复用。标题栏高度 56px，标题相对整栏居中，不受左右文字长短影响。最高高度包含标题栏，默认 70dvh，可通过 maxHeight 覆盖。

支持 `maskClosable`。默认 `true`；设为 `false` 时禁止点击蒙层关闭，便于裁剪等场景。
