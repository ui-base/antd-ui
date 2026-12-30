# @antd-ui/verification-code

验证码输入。输入框和发送按钮共用一套发送与倒计时状态，可直接放进 `Form.Item`。只需要按钮时用 `VerificationCodeButton`，完全自定义布局时用 `useVerificationCode`。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/verification-code @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 内使用。

---

## 2. 用法

```tsx
import { VerificationCodeInput } from '@antd-ui/verification-code';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Form } from 'antd';

export function Demo() {
  return (
    <ConfigProvider>
      <Form>
        <Form.Item name="code" label="验证码" rules={[{ required: true }]}>
          <VerificationCodeInput
            length={6}
            beforeSend={async () => {
              // 返回 false 时不发送，例如手机号还没填
              return true;
            }}
            onSend={async () => {
              const { retryAfter } = await sendCode();
              return retryAfter; // 本次倒计时秒数；不返回时默认 60 秒
            }}
          />
        </Form.Item>
      </Form>
    </ConfigProvider>
  );
}
```

### 倒计时

剩余时间按截止时间计算，页面切到后台再回来仍然准确。`onSend` 抛错或返回被拒绝的 Promise 时不开始倒计时；返回 `false` 表示主动取消。

`persistKey` 把截止时间存进 `localStorage`。刷新、重新挂载或相同 key 的其他实例都会继续同一段倒计时。可以按场景和手机号区分，例如 `login:13800000000`。

发送途中切换 `persistKey` 时，新的 key 可以立即发送。原来那次请求的倒计时记在原来的 key 上，不再触发 `onSent`。

`autoSend` 对每个 `persistKey` 只自动发送一次。已经发送成功过，或恢复了尚未结束的倒计时，都不会再自动发送。组件被 `disabled` 或外层 `Form` 禁用期间不会发送，解除禁用后才会自动发送。

```tsx
<VerificationCodeInput persistKey={`login:${phone}`} onSend={sendCode} />
```

### 布局

- `layout` 默认 `compact`，输入框和按钮紧贴。
- `separate` 把两者分开。
- `inline` 把按钮放进输入框内部，适合空间较窄的场景。
- `otp` 是分格输入，发送按钮在格子下方。

```tsx
<Form.Item name="code" label="验证码" rules={[{ required: true, len: 6 }]}>
  <VerificationCodeInput layout="otp" onSend={sendCode} onComplete={verify} />
</Form.Item>
```

`otp` 布局默认 6 位，可用 `length` 调整。全选后可以一次清空、替换或复制。格子的边长取 antd 的控件高度，跟随 `size` 和主题，容器不够宽时自动缩小。`classNames.input` 和 `styles.input` 作用于每个格子。这种布局不支持 `placeholder`、`prefix` 和 `allowClear`。

### 输入

- `charset` 默认 `numeric`，只保留数字；`alphanumeric` 保留字母和数字；`any` 不限制。全角字符和各语言的数字会转成半角。
- `length` 限制位数，达到时触发 `onComplete`。
- 发送成功后自动聚焦输入框并激活键盘，可用 `focusAfterSend={false}` 关闭。点击发送按钮时不会提前聚焦，也不会提前弹出键盘。
- `autoComplete` 默认 `one-time-code`，支持填入短信验证码，并减少浏览器提示历史输入。

### 独立使用

`VerificationCodeButton` 适合搭配任意输入组件，或单独触发发送：

```tsx
import { VerificationCodeButton } from '@antd-ui/verification-code';

<VerificationCodeButton persistKey="login" onSend={sendCode} />;
```

`useVerificationCode` 返回 `sending`、`remaining`、`sent`、`canSend`，以及 `send`、`start`、`reset`。`actionRef` 也可以在组件外调用同样的操作。

### 文案

按钮文字跟随当前语言。`sendText`、`resendText` 和 `countdownText` 可以覆盖。

输入框和按钮在同一行且空间不足时，内置倒计时文案只显示秒数，例如 `60s`，读屏仍会读出完整文案。自定义的 `countdownText` 始终原样显示。

按钮默认带发送图标，可用 `buttonProps={{ icon }}` 替换，传 `icon: null` 隐藏。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
