import { SendOutlined } from '@ant-design/icons';
import { useVerificationCode, VerificationCodeInput } from '@antd-ui/verification-code';
import { Button, Form, Input, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => (
  <Space orientation="vertical" size="small" style={{ width: '100%' }}>
    <Typography.Text strong>{props.title}</Typography.Text>
    <Typography.Text type="secondary">{props.desc}</Typography.Text>
    {props.children}
  </Space>
);

async function sendCode() {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return 60;
}

/** 演示验证码输入、分格输入和自定义倒计时。 */
export const VerificationCodeDemo: FC = () => {
  const [submitted, setSubmitted] = useState('尚未提交');
  const [otpSubmitted, setOtpSubmitted] = useState('尚未提交');
  const state = useVerificationCode({ onSend: sendCode });

  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Scene title="表单" desc="默认只接受数字，发送成功后倒计时。">
        <Form
          onFinish={(values: { phone: string; code: string }) => {
            setSubmitted(`${values.phone} / ${values.code}`);
          }}
        >
          <Form.Item name="phone" label="手机号" rules={[{ required: true }]}>
            <Input inputMode="tel" autoComplete="off" placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prev, next) => prev.phone !== next.phone}>
            {({ getFieldValue }) => (
              <Form.Item name="code" label="验证码" rules={[{ required: true, len: 6 }]}>
                <VerificationCodeInput
                  length={6}
                  persistKey={`demo:${getFieldValue('phone') ?? ''}`}
                  sendDisabled={!getFieldValue('phone')?.trim()}
                  onSend={sendCode}
                />
              </Form.Item>
            )}
          </Form.Item>
          <Button htmlType="submit">提交</Button>
        </Form>
        <Typography.Text>提交结果：{submitted}</Typography.Text>
      </Scene>
      <Scene title="按钮在输入框内" desc="layout 为 inline，适合空间较窄的场景。">
        <VerificationCodeInput layout="inline" charset="alphanumeric" onSend={sendCode} />
      </Scene>
      <Scene title="分格输入" desc="layout 为 otp，默认 6 位，同样可以直接放进表单。">
        <Form
          name="otp"
          onFinish={(values: { code: string }) => setOtpSubmitted(values.code)}
          onReset={() => setOtpSubmitted('尚未提交')}
        >
          <Form.Item name="code" label="验证码" rules={[{ required: true, len: 6 }]}>
            <VerificationCodeInput layout="otp" onSend={sendCode} />
          </Form.Item>
          <Space>
            <Button htmlType="submit">提交</Button>
            <Button htmlType="reset">重置</Button>
          </Space>
        </Form>
        <Typography.Text>提交结果：{otpSubmitted}</Typography.Text>
      </Scene>
      <Scene title="自定义展示" desc="useVerificationCode 提供剩余时间和发送状态。">
        <Space wrap>
          <Button
            icon={<SendOutlined />}
            loading={state.sending}
            disabled={!state.canSend}
            onClick={() => void state.send()}
          >
            {state.remaining > 0
              ? `${state.remaining} 秒`
              : state.sent
                ? '重新发送'
                : '发送验证码'}
          </Button>
          <Button onClick={state.reset}>重置</Button>
        </Space>
      </Scene>
    </Space>
  );
};
