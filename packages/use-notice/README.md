# @antd-ui/use-notice

响应式反馈 Hook，自动适配 PC 与 H5，提供 `alert`、`confirm`、`toast` 与 `notification`。

端类型与语言默认读取 `@antd-ui/config-provider`。按钮文字内置多语言：`zh-CN` 为母本，中英同步提供，其余语言按需加载。文案由 `@i18nx/react` 提供，`useNotice` 通过 `useTranslate` 跟随全局语言。也可以通过 `texts` 或单次调用的 `okText` / `cancelText` 传入自定义文字。

---

## 1. 安装

```bash
pnpm add @antd-ui/use-notice @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@ant-design/icons`、`antd`、`react`、`react-dom`。

`useNotice` 需要放在 antd 的 `App` 组件内使用。建议同时包裹 `@antd-ui/config-provider`，以便全局共享 `isMobile` 与 `language`。

Hook 可以在服务端调用。`alert`、`confirm`、`toast`、`notification` 依赖 DOM，请在客户端事件里触发。`alert` 与 `confirm` 打开期间会锁住页面滚动，关闭后恢复。

---

## 2. 用法

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';
import { useNotice } from '@antd-ui/use-notice';
import { App } from 'antd';
import zhCN from 'antd/locale/zh_CN';

function Demo() {
  const notice = useNotice();

  return (
    <>
      <button onClick={() => notice.toast('已保存')}>toast</button>
      <button onClick={() => notice.alert('操作完成')}>alert</button>
      <button
        onClick={async () => {
          const ok = await notice.confirm('确认删除？');
          if (ok) {
            notice.toast({ content: '已删除', type: 'success' });
          }
        }}
      >
        confirm
      </button>
      <button
        onClick={() => notice.notification({ title: '新消息', content: '你有一条通知' })}
      >
        notification
      </button>
    </>
  );
}

export function AppDemo() {
  return (
    <ConfigProvider locale={zhCN}>
      <App>
        <Demo />
      </App>
    </ConfigProvider>
  );
}
```

### 自定义按钮文字

```tsx
const notice = useNotice({
  locale: 'en-US',
  texts: { ok: 'Continue', cancel: 'Back', iSee: 'Close' },
});

notice.alert({ content: 'Done', okText: 'Got it' });
notice.confirm({ content: 'Delete?', okText: 'Delete', cancelText: 'Keep' });
notice.confirm({
  content: '删除后不可恢复',
  okText: '删除',
  danger: true,
});
```

优先级：单次调用传入的文字 > `useNotice({ texts })` > 内置 i18n。

语言优先级：`useNotice({ locale })` > `@antd-ui/config-provider` 的全局 `language`。

### 样式

外观默认跟随 antd token。改主题色、圆角、字号时，优先改 `@antd-ui/config-provider` 的 `theme.token`：

```tsx
<ConfigProvider theme={{ token: { colorInfo: '#1677ff', borderRadiusLG: 12 } }}>
  <App>{children}</App>
</ConfigProvider>
```

局部覆盖优先级：单次调用 > `useNotice(options)` > `@antd-ui/config-provider` 的 `components.notice`。

语义节点优先使用与 antd 对齐的名字：`root`、`container`、`header`、`title`、`body`、`footer`、`icon`、`description`。`modal`、`content`、`actions`、`toast`、`toastIcon`、`toastContent`、`notification` 仍可用。

```tsx
<ConfigProvider components={{ notice: { className: 'notice-local' } }}>
  ...
</ConfigProvider>;

const notice = useNotice({
  classNames: { okButton: 'notice-ok' },
});

notice.alert({
  content: '完成',
  styles: { root: { width: 320 } },
});
```

---

## 3. API

### `useNotice(options?)`

| 参数           | 说明                                                | 默认值              |
| -------------- | --------------------------------------------------- | ------------------- |
| `locale`       | BCP 47 语言码，如 `zh-CN`、`zh_CN`、`en-US`         | 跟随全局 `language` |
| `texts.ok`     | 确认按钮文字                                        | 内置 i18n           |
| `texts.cancel` | 取消按钮文字                                        | 内置 i18n           |
| `texts.iSee`   | alert 确认按钮文字                                  | 内置 i18n           |
| `className`    | 根节点 className                                    | -                   |
| `classNames`   | 语义化节点 className，如 `root`、`body`、`okButton` | -                   |
| `styles`       | 语义化节点 style，如 `root`、`body`、`okButton`     | -                   |

返回：

| 方法                               | 说明                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `alert(content \| options)`        | 提示对话框，确认后 resolve                                             |
| `confirm(content \| options)`      | 确认对话框，确认 `true`，取消 `false`。`danger: true` 时确认按钮为红色 |
| `toast(content \| options)`        | 轻提示。PC 使用 Message，H5 使用居中 Toast                             |
| `notification(content \| options)` | 通知提醒。H5 置于顶部                                                  |
| `isMobile`                         | 当前是否为移动端，来自全局配置                                         |

`toast` 与 `notification` 的 `duration` 单位为毫秒。toast 默认 `1500`，notification 默认 `3000`。H5 下 notification 贴近顶部展示，并避开安全区。

---

## 4. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
