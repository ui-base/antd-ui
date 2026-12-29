# antd-ui

基于 Ant Design 封装一系列可供 **PC 和 H5 共享** 的组件或钩子。

- 一组件一包，独立发包
- npm 包使用 scope：`@antd-ui/*`
- 版本与 changelog：Changesets
- `develop` 推送后对有 changeset 的包发 npm `next` 预览版；正式版走 `main`

## 开发

```bash
pnpm install
pnpm dev        # playground
pnpm test
pnpm build
pnpm changeset  # 记录变更
pnpm version    # bump 版本并写 CHANGELOG
pnpm release    # 发布到 npm
# 预览：pnpm add @antd-ui/<pkg>@next
```

工具链对齐 [aomex-contrib](https://github.com/aomex/aomex-contrib)：Node >= 24、pnpm、Prettier、commitlint、husky、TypeScript、vitest、tsdown、Changesets。本仓是前端库，构建目标为 browser，测试环境为 happy-dom。组件和钩子支持 SSR。

## 在线预览

playground 部署在 [GitHub Pages](https://ui-base.github.io/antd-ui/)。推送到 `main` 后由 `.github/workflows/deploy-pages.yml` 自动构建并发布，也可以在 Actions 页面手动触发。首次使用前，需要在仓库 **Settings → Pages** 中把 Source 设为 **GitHub Actions**。

## 包

| 包                                                              | 说明              |
| --------------------------------------------------------------- | ----------------- |
| [`config-provider`](./packages/config-provider)                 | 共享配置 Provider |
| [`use-notice`](./packages/use-notice)                           | 响应式反馈 Hook   |
| [`use-page-lock`](./packages/use-page-lock)                     | 弹层滚动锁定 Hook |
| [`adaptive-select`](./packages/adaptive-select)                 | 响应式选择器      |
| [`adaptive-select-overlay`](./packages/adaptive-select-overlay) | H5 选择确认层     |
| [`adaptive-date-picker`](./packages/adaptive-date-picker)       | 响应式日期时间    |
| [`adaptive-modal`](./packages/adaptive-modal)                   | 响应式弹窗        |
| [`adaptive-tooltip`](./packages/adaptive-tooltip)               | 响应式 Tooltip    |
| [`adaptive-tabs`](./packages/adaptive-tabs)                     | 响应式标签页      |
| [`crop-upload`](./packages/crop-upload)                         | 裁剪上传          |
| [`crop-upload-form-item`](./packages/crop-upload-form-item)     | 裁剪上传表单项    |
| [`quantity-input`](./packages/quantity-input)                   | 电商数量输入      |
| [`amount-input`](./packages/amount-input)                       | 金额输入与展示    |
| [`verification-code`](./packages/verification-code)             | 验证码输入        |
| [`copy`](./packages/copy)                                       | 复制控件          |
| [`tiptap`](./packages/tiptap)                                   | 富文本编辑器      |
