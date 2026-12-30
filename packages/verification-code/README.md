# @antd-ui/verification-code

验证码输入。输入框和「获取验证码」按钮放在一起，自带倒计时，可以直接放进表单。支持 SSR。

只需要发送按钮时用 `VerificationCodeButton`。要完全自己排版时用 `useVerificationCode`。

## 安装

```bash
pnpm add @antd-ui/verification-code @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。按钮文字会跟随当前语言。

发送验证码需要自己提供 `onSend`，在里面请求接口。

## 最小示例

```tsx
import { VerificationCodeInput } from '@antd-ui/verification-code';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Form, Input } from 'antd';
import zhCN from 'antd/locale/zh_CN';

async function sendCode() {
  // 换成你们的发送接口
  await fetch('/api/send-code', { method: 'POST' });
}

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <Form>
        <Form.Item name="phone" label="手机号" rules={[{ required: true }]}>
          <Input placeholder="请输入手机号" />
        </Form.Item>
        <Form.Item name="code" label="验证码" rules={[{ required: true }]}>
          <VerificationCodeInput length={6} onSend={sendCode} />
        </Form.Item>
      </Form>
    </ConfigProvider>
  );
}
```

页面上会出现验证码输入框，右侧有「获取验证码」。点按钮后开始倒计时，文字类似「60 秒后重新获取」；这一行比较窄时会缩短成「60s」。倒计时结束后按钮变成「重新获取」。

发送成功后，输入框会自动获得焦点，手机上会弹出键盘。点发送按钮时不会提前弹出键盘。

## 常见用法

### 发送前先检查手机号

```tsx
import { VerificationCodeInput } from '@antd-ui/verification-code';
import { Form, Input } from 'antd';

export function Demo() {
  const [form] = Form.useForm();

  return (
    <Form form={form}>
      <Form.Item name="phone" label="手机号" rules={[{ required: true }]}>
        <Input placeholder="请输入手机号" />
      </Form.Item>
      <Form.Item name="code" label="验证码" rules={[{ required: true }]}>
        <VerificationCodeInput
          length={6}
          beforeSend={async () => {
            const phone = form.getFieldValue('phone');
            if (!phone) {
              return false;
            }
            return true;
          }}
          onSend={sendCode}
        />
      </Form.Item>
    </Form>
  );
}
```

`beforeSend` 返回 `false` 时，不会发送，也不会开始倒计时。

### 由接口决定倒计时秒数

```tsx
<VerificationCodeInput
  length={6}
  onSend={async () => {
    const response = await fetch('/api/send-code', { method: 'POST' });
    const data = (await response.json()) as { retryAfter: number };
    return data.retryAfter;
  }}
/>
```

`onSend` 返回数字时按这个秒数倒计时。不返回时默认 60 秒。发送失败后不会开始倒计时。

### 刷新页面后继续倒计时

```tsx
<VerificationCodeInput persistKey="login" length={6} onSend={sendCode} />
```

同一个 `persistKey` 会记住这次倒计时。刷新页面，或同一页面里另一个相同 key 的输入框，都会接着倒数。不同手机号用不同 key，例如 `login:13800000000`。

### 进入页面后自动发送一次

```tsx
<VerificationCodeInput autoSend persistKey="login" length={6} onSend={sendCode} />
```

已经发送过、或倒计时还没结束时，不会再自动发送。

### 换成其它外观

```tsx
<VerificationCodeInput layout="separate" onSend={sendCode} />
<VerificationCodeInput layout="inline" onSend={sendCode} />
<VerificationCodeInput layout="otp" onSend={sendCode} />
```

- 默认：输入框和按钮紧挨着
- `separate`：两者分开
- `inline`：按钮放在输入框里面
- `otp`：分成 6 个格子，按钮在格子下方

```tsx
<VerificationCodeInput
  layout="otp"
  onSend={sendCode}
  onComplete={(value) => {
    console.log('已输满', value);
  }}
/>
```

### 只要发送按钮

```tsx
import { VerificationCodeButton } from '@antd-ui/verification-code';
import { Input } from 'antd';

export function Demo() {
  return (
    <>
      <Input placeholder="请输入验证码" />
      <VerificationCodeButton persistKey="login" onSend={sendCode} />
    </>
  );
}
```

### 改按钮文字

```tsx
<VerificationCodeInput
  sendText="发送短信"
  resendText="重新发送"
  countdownText={(seconds) => `${seconds} 秒后重试`}
  onSend={sendCode}
/>
```

## 常用参数

| 参数             | 说明                              | 默认值    |
| ---------------- | --------------------------------- | --------- |
| `onSend`         | 点击发送时调用，必填              | -         |
| `beforeSend`     | 发送前检查，返回 `false` 则不发送 | -         |
| `countdown`      | 默认倒计时秒数                    | `60`      |
| `persistKey`     | 刷新后继续倒计时用的名字          | -         |
| `autoSend`       | 进入页面后是否自动发送一次        | `false`   |
| `length`         | 验证码位数。`otp` 布局默认 `6`    | 不限制    |
| `layout`         | 外观                              | 紧挨着    |
| `charset`        | 允许输入的字符，默认只允许数字    | `numeric` |
| `focusAfterSend` | 发送成功后是否自动聚焦输入框      | `true`    |
| `disabled`       | 是否禁用输入和发送                | `false`   |
