面向在本仓库工作的 AI Agent。

## 仓库定位

- 本仓是 **前端组件 monorepo**：基于 Ant Design 封装可供 PC 和 H5 共享的组件或钩子
- `packages/*` 里每个目录都是独立组件包，独立构建、独立发 npm
- npm scope：`@antd-ui/*`，包名与目录名一致，例如 `@antd-ui/adaptive-modal`
- 对 `antd`、`react`、`react-dom` 使用 **peerDependencies**，不要打进产物
- 包之间互相依赖时使用 `workspace:^`
- 组件需同时考虑桌面与移动端交互，不要做成仅 PC 可用的封装
- 不要再做一个聚合全部组件的 `@antd-ui/antd-ui` 总包

## 组件写法

- React 组件必须使用如下格式，不要写成 `export function Xxxx`：

```ts
export const Xxxx: FC<OwnProps> = (props) => {};
```

- `FC` 从 `react` 做 type import：`import type { FC } from 'react'`
- `OwnProps` 表示该组件自身 props；需要对外暴露时再导出
- 参数统一写成 `(props) =>`，在函数体内读取 `props.xxx`
- Hook 仍用函数声明，例如 `export function useNotice()`

## 文档与文案

- 代码注释、JSDoc、`README.md` 使用简体中文
- 可选配置的默认值在 JSDoc 里写 **`默认值：\`xxx\``**，不要用 `@default`
- 用法写在各自包的 `README.md`，不要只留标题
- **不要**由 Agent 主动生成或改写 `CHANGELOG.md`；由 Changesets 在 `pnpm version` 时写入

## 环境与工具

- 运行时：`node >= 24`，包管理：`pnpm`
- 提交信息：conventional commits（commitlint）
- 格式化：Prettier；提交前 husky 会跑 `prettier --check` 与 `tsc`
- 测试：vitest + happy-dom + Testing Library
- 构建：各包 `prepublishOnly`（tsdown，`platform: browser`）；默认走仓库根 `tsdown.config.ts`
- 本地预览：`pnpm dev`（`playground`）

## 发包

- 使用 Changesets：改代码后补 changeset，发布走 `pnpm version` / `pnpm release`
