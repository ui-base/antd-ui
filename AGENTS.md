面向在本仓库工作的 AI Agent。

## 仓库定位

- 本仓是 **前端组件 monorepo**：基于 Ant Design 封装可供 PC 和 H5 共享的组件或钩子
- `packages/*` 里每个目录都是独立组件包，独立构建、独立发 npm
- npm scope：`@antd-ui/*`，包名与目录名一致，例如 `@antd-ui/adaptive-modal`
- 对 `antd`、`@ant-design/icons`、`react`、`react-dom` 使用 **peerDependencies**，不要打进产物
- 包之间互相依赖时使用 `workspace:^`
- 组件需同时考虑桌面与移动端交互，不要做成仅 PC 可用的封装
- 组件和钩子**必须支持 SSR**：模块顶层和渲染阶段不要直接访问 `window` / `document`，浏览器 API 放到 effect 或事件里，并做好 `typeof window === 'undefined'` 防护。每个包补 `test/ssr.test.tsx`，用 `@vitest-environment node` 和 `renderToString` 验证无 DOM 时可渲染
- **需要支持主流 SSR 框架。** Next.js App Router、Next.js Pages Router、Remix、Vite SSR 都要能用。包入口要能被这些框架直接引用；交互组件按客户端组件发布。构建产物不能依赖 Vite 专有 API。首屏文案和样式要在 `renderToString` 和流式 SSR 里进入 HTML。不要把 Next.js、Remix 这类框架的专用 API 写进组件包
- **SSR 进入页面不能闪。** 首屏 HTML 就要带上当前语言文案、当前端该有的结构和样式。语言包同步打进主包。组件样式在渲染时写进 HTML，不要等挂载后再往 `document` 里插 `<style>`。会改排版的页面状态，比如 `html` 根字号和 `antd-ui-mobile`，首屏也要生效。服务端默认读不到当前浏览器 UA，调用方传入 `isMobile` 或 `userAgent`；语言传入 `language`。没传时服务端按电脑、回退语言输出，水合后再切换，页面会跳。SSR 用例要断言首屏 HTML 含关键文案和样式，不能只验证不抛错
- 样式优先消费 antd token；允许用户通过 ConfigProvider、组件 props 或单次调用覆盖 `className` / `classNames` / `styles`
- 不要再做一个聚合全部组件的 `@antd-ui/antd-ui` 总包
- **不允许使用 deprecated 的属性或方法。** 依赖库、本仓组件、playground 和文档都用当前 API。发现旧写法就改成替代写法，不要继续调用、透传，也不要再包一层旧名字

## 样式

- 组件样式与 antd 保持一致，使用普通 class 选择器，如 `.antd-ui-xxx`，并尽量保持单个 class 的优先级
- 不要用 `` 把整个选择器降成零优先级。只有在已有选择器上追加条件、且不能抬高原优先级时才使用，例如 `config-provider` 改写 antd 的 `:hover`
- 通过 `@ant-design/cssinjs` 的 `useStyleRegister` 注册样式时传入 `layer: { name: 'antd' }`，让用户开启 `<StyleProvider layer>` 后样式与 antd 进入同一层。不要自行强制套 `@layer`
- **不要乱用新的 CSS 特性。** 优先使用成熟、常见的写法，兼容范围以 antd 支持的浏览器为准。能用普通 class、状态 class 或 antd token 解决的，就不要用 `:has()`、`:is()`、容器查询、`color-mix()` 等特性；确有必要时在注释里说明原因

## 组件写法

- React 组件必须使用如下格式，不要写成 `export function Xxxx`：

```ts
export const Xxxx: FC<OwnProps> = (props) => {};
```

- `FC` 从 `react` 做 type import：`import type { FC } from 'react'`
- `OwnProps` 表示该组件自身 props；需要对外暴露时再导出
- 参数统一写成 `(props) =>`，在函数体内读取 `props.xxx`
- Hook 仍用函数声明，例如 `export function useNotice()`
- 各包 `src/index.ts` 第一行写 `'use client'`，让 Next.js App Router 的服务端组件可以直接引用
- 静态 `import` / `export ... from` 不写 `.ts` / `.tsx` 后缀。动态 `import()` 和 `import.meta.glob` 需要带后缀：源码是 `.ts`。根目录 `tsdown.config.ts` 由 Node 直接加载

## 文档与文案

- 代码注释、JSDoc、`README.md` 使用简体中文
- 文案不要有 AI 味。像同事写说明：直接说做什么、看到什么。不要口号、排比、总结腔，不要每条先加粗一句再展开，不要写「不是 A，而是 B」，不要用「值得注意」「简单来说」「一站式」「丝滑」「即可轻松」这类套话。保姆级教程也按这个语气写，步骤清楚就行，不要写成宣传稿
- 可选配置的默认值在 JSDoc 里写 **`默认值：\`xxx\``**，不要用 `@default`
- 用法写在各自包的 `README.md`，不要只留标题
- `README.md` 按保姆级教程写，面向第一次接入的人：按「安装 → 放进项目 → 最小示例 → 常见用法」逐步说明。每一步写清做什么、贴哪段可直接复制的完整代码、做完后页面上会看到什么。不要假设读者已经知道本仓其它包、内部约定或构建方式
- 安装命令只写本仓包，以及项目里不一定有的依赖。`antd`、`@ant-design/icons`、`react`、`react-dom` 默认已经装好，不要再写进安装命令
- `README.md` 只写使用者需要知道的内容：怎么装、怎么用、有哪些参数、默认表现、用法上的限制。实现原理、内部机制、兼容性处理过程、构建与语言包加载细节不要写进 README
- `README.md` 不写开发模式：不要写本地开发、安装依赖、预览、测试、构建、changeset、发布或仓库维护步骤
- 根目录 `README.md` 写所有包的通用特性，说明解决了什么痛点，并明确写出支持 SSR、首屏不闪；各包自己的差异写在对应包的 README 里
- 回复维护者时，需要动手的步骤也写成保姆级教程：按顺序写清打开哪里、点什么、执行哪条命令、成功后看到什么。技术细节留在代码和注释里，回复里只保留完成这件事所必需的信息
- **不要**由 Agent 主动生成或改写 `CHANGELOG.md`；由 Changesets 在 `pnpm version` 时写入

## 环境与工具

- 运行时：`node >= 24`，包管理：`pnpm`
- 提交信息：conventional commits（commitlint）
- 格式化：Prettier；提交前 husky 会跑 `prettier --check` 与 `tsc`
- 测试：vitest + happy-dom + Testing Library；SSR 用例走 node 环境
- 构建：各包 `prepublishOnly`（tsdown，`platform: browser`）；默认走仓库根 `tsdown.config.ts`
- 本地预览：`pnpm dev`（`playground`）

## 国际化

- 语言码使用 BCP 47 闭集（`I18N_LANGUAGES`），与 antd locale 对齐，母本为 `zh-CN`；解析走 `resolveI18nLanguage`
- 横线 / 下划线 / 大小写，以及 antd 的 `by_BY`、`tk_TK`、`zh_CN`、`uz-latn` 等写法走别名，归一到规范码
- i18n 运行时使用 `@i18nx/react`：`createI18n` 返回 `I18n` 实例；`ConfigProvider` 把当前语言写入 `I18n.Context`；组件用 `useTranslate` / `i18n.Translate` 读文案
- 有文案的包把语言包放在 `src/i18n/locales/`：全部文件都用 `export default`。`zh-cn.ts` 为母本并用 `I18n.define`，其余语言 `import zh from './zh-cn'` 后用 `I18n.satisfies(zh).define`
- 全部语言同步打进主包，保证 SSR 首屏就是当前语言。`src/i18n/index.ts` 用 `import.meta.glob('./locales/*.ts', { eager: true, import: 'default' })` 收集全部语言，交给 `createI18n({ locales })`
- `en-GB`、`fr-BE`、`fr-CA`、`nl-BE`、`es-US` 走文件别名，不单独建文件
- 缺语言包时回退 `fallbackLanguage` 对应文案。`ConfigProvider` 的 `fallbackLanguage` 同样作用于缺包；回退语言包缺失时抛错，不改用其它语言
- 新增语言时补 `locales/` 文件即可，`index.ts` 会按文件名自动收入

## 发包

- 使用 Changesets：改代码后补 changeset，发布走 `pnpm version` / `pnpm release`
- changeset 只写使用者能看懂的一句话。同一批未发布改动合并记录，不要按实现细节展开，也不要为文档改动再单独拆一份
