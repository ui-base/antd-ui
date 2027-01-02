# @antd-ui/adaptive-table

## 1.0.0

### Minor Changes

- [`5d928e1`](https://github.com/ui-base/antd-ui/commit/5d928e17cb46507c6bb51eb16f4d4141404bb780) Thanks [@geekact](https://github.com/geekact)! - 新增响应式表格和分页。表格在电脑上与 antd Table 相同，手机上可横向滚动，并支持钉住左右列、拖动行排序和表头 sticky。分页默认居中，手机上只留左右箭头和当前页，页码有固定宽度，长按箭头可看上一页、下一页。传入 showQuickJumper 时，手机上当前页变成输入框，可以跳页。align 和表格 placement 在手机上与电脑相同。

### Patch Changes

- [`52e44e7`](https://github.com/ui-base/antd-ui/commit/52e44e743c5c0bb2cf978a8f8aa6524134a12633) Thanks [@geekact](https://github.com/geekact)! - 新增抽屉。打开后锁住背景滑动，并按滑出方向避开安全区。关闭按钮在右上角，与弹窗一致。弹窗和确认层改用这层抽屉。

- Updated dependencies [[`52e44e7`](https://github.com/ui-base/antd-ui/commit/52e44e743c5c0bb2cf978a8f8aa6524134a12633), [`5d928e1`](https://github.com/ui-base/antd-ui/commit/5d928e17cb46507c6bb51eb16f4d4141404bb780), [`ae2a85e`](https://github.com/ui-base/antd-ui/commit/ae2a85e8ee8411e05cae6a77c4b90b5c424c1382)]:
  - @antd-ui/adaptive-pagination@1.0.0
  - @antd-ui/config-provider@0.2.0
