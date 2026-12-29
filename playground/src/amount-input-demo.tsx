import { AmountInput, toDisplayAmount } from '@antd-ui/amount-input';
import { Button, Form, Segmented, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

const rates = {
  CNY: 7.2,
  EUR: 0.92,
  JPY: 157,
} as const;

type DisplayCurrency = keyof typeof rates;

/** 演示 AmountInput 的分单位、汇率换算、上下限和表单提交。 */
export const AmountInputDemo: FC = () => {
  const [cents, setCents] = useState<number | null>(1234);
  const [fxCents, setFxCents] = useState<number | null>(1000);
  const [currency, setCurrency] = useState<DisplayCurrency>('CNY');
  const [formValue, setFormValue] = useState('尚未提交');
  const rate = rates[currency];
  const displayMin = toDisplayAmount(100, {
    rate,
    precision: currency === 'JPY' ? 0 : 2,
  });

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        输入框按展示币种编辑，表单拿到的是记账金额。scale 固定默认为 100，即按「分」记账。
      </Typography.Text>
      <Scene
        title="分单位"
        desc="value 为 1234 时显示 12.34。允许清空，也可输入 1e2 这类科学计数。"
      >
        <AmountInput value={cents} currency="USD" onChange={setCents} />
        <Typography.Text>记账金额：{cents ?? '空'}</Typography.Text>
      </Scene>
      <Scene
        title="汇率换算"
        desc="记账币种固定，切换展示币种后输入框金额跟着变，回传值仍是记账金额。"
      >
        <Segmented
          value={currency}
          onChange={setCurrency}
          options={[
            { value: 'CNY', label: 'CNY' },
            { value: 'EUR', label: 'EUR' },
            { value: 'JPY', label: 'JPY' },
          ]}
        />
        <AmountInput
          value={fxCents}
          currency={currency}
          scale={100}
          rate={rate}
          min={100}
          max={50000}
          grouped
          onChange={setFxCents}
        />
        <Typography.Text>
          记账金额：{fxCents ?? '空'}，展示下限约 {displayMin}
          。输入低于下限时，数字右侧会用灰色显示失焦后的金额。
        </Typography.Text>
      </Scene>
      <Scene title="主单位记账" desc="scale 为 1 时，value 与输入框都是主单位。">
        <AmountInput defaultValue={19.9} scale={1} currency="CNY" suffix="CNY" />
      </Scene>
      <Scene
        title="日元"
        desc="currency 为 JPY 时小数位为 0，scale 仍为 100，value 为 150000 时显示 1500。"
      >
        <AmountInput defaultValue={150000} currency="JPY" suffix="JPY" min={100000} />
      </Scene>
      <Scene title="关闭科学计数" desc="allowExponent 为 false 时，输入字母 e 会被拒绝。">
        <AmountInput defaultValue={1234} currency="USD" allowExponent={false} />
      </Scene>
      <Scene title="禁用" desc="禁用后不能改金额。">
        <AmountInput value={888} currency="USD" disabled />
      </Scene>
      <Scene title="表单" desc="可直接放进 Form.Item，提交记账金额。">
        <Form
          onFinish={(values: { amount: number | null }) => {
            setFormValue(values.amount == null ? '空' : String(values.amount));
          }}
        >
          <Form.Item
            name="amount"
            label="金额"
            initialValue={2500}
            rules={[{ required: true, message: '请输入金额' }]}
          >
            <AmountInput currency="USD" min={1} />
          </Form.Item>
          <Button htmlType="submit">提交金额</Button>
        </Form>
        <Typography.Text>提交结果：{formValue}</Typography.Text>
      </Scene>
    </Space>
  );
};
