# antd-ui

基于 Ant Design 的组件，电脑和手机共用一套代码，支持 SSR。首屏按当前语言和端类型输出。

antd 在电脑上够用，到手机上经常别扭：下拉和弹窗难点，提示要靠鼠标悬停，打开弹层后背景页跟着滑，按钮和字也偏小。这些组件在电脑上保持 antd 原来的用法；到手机上，选择、弹窗、日期会改成底部面板，点击区域更大，弹层打开时背景页不会跟着滑。语言和主题继续用现有的 antd 配置。

每个组件单独安装，包名以 `@antd-ui/` 开头。

预览：[https://ui-base.github.io/antd-ui/](https://ui-base.github.io/antd-ui/)

## 开始使用

先看 [`@antd-ui/config-provider`](./packages/config-provider)，装好并包进项目。再打开下表里要用的包，按里面的安装、接入和示例做一遍。

| 包                                                              | 做什么                   |
| --------------------------------------------------------------- | ------------------------ |
| [`config-provider`](./packages/config-provider)                 | 全局配置，先装这个       |
| [`use-notice`](./packages/use-notice)                           | 轻提示、确认框、通知     |
| [`adaptive-select`](./packages/adaptive-select)                 | 选择器                   |
| [`adaptive-date-picker`](./packages/adaptive-date-picker)       | 日期时间选择             |
| [`adaptive-drawer`](./packages/adaptive-drawer)                 | 抽屉                     |
| [`adaptive-modal`](./packages/adaptive-modal)                   | 弹窗                     |
| [`adaptive-tooltip`](./packages/adaptive-tooltip)               | 文字提示                 |
| [`adaptive-tabs`](./packages/adaptive-tabs)                     | 标签页                   |
| [`adaptive-table`](./packages/adaptive-table)                   | 表格                     |
| [`adaptive-pagination`](./packages/adaptive-pagination)         | 分页                     |
| [`quantity-input`](./packages/quantity-input)                   | 数量输入                 |
| [`amount-input`](./packages/amount-input)                       | 金额输入和展示           |
| [`verification-code`](./packages/verification-code)             | 验证码                   |
| [`crop-upload`](./packages/crop-upload)                         | 裁剪上传                 |
| [`crop-upload-form-item`](./packages/crop-upload-form-item)     | 表单里的裁剪上传         |
| [`copy`](./packages/copy)                                       | 复制                     |
| [`scrollview`](./packages/scrollview)                           | 滚动视图                 |
| [`tiptap`](./packages/tiptap)                                   | 富文本编辑器             |
| [`adaptive-select-overlay`](./packages/adaptive-select-overlay) | 自定义手机确认面板       |
| [`use-page-lock`](./packages/use-page-lock)                     | 自定义弹层时锁住背景滑动 |

后两个是自己做弹层时用的。已经在用本仓库的抽屉、弹窗、选择器，就不用再装。
