import { QuantityInput } from '@antd-ui/quantity-input';
import { Button, Form, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space direction="vertical" size="small">
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

/** 演示 QuantityInput 的默认数量、库存上限、步进和表单提交。 */
export const QuantityInputDemo: FC = () => {
  const [quantity, setQuantity] = useState(1);
  const [formValue, setFormValue] = useState('尚未提交');

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Title level={4}>quantity-input</Typography.Title>
      <Typography.Text type="secondary">
        电商数量输入。左侧减少、中间可输入、右侧增加。H5 默认更大尺寸。
      </Typography.Text>
      <Scene title="受控数量" desc="默认最小 1，当前库存上限 8。">
        <QuantityInput
          value={quantity}
          max={8}
          onChange={(value) => setQuantity(value ?? 1)}
        />
        <Typography.Text>当前数量：{quantity}</Typography.Text>
      </Scene>
      <Scene title="按 2 件起售" desc="min 与 step 都是 2，失焦会对齐到偶数。">
        <QuantityInput defaultValue={2} min={2} step={2} max={20} />
      </Scene>
      <Scene title="禁用" desc="禁用后加减和输入都不可用。">
        <QuantityInput defaultValue={3} disabled />
      </Scene>
      <Scene title="表单" desc="可直接放进 Form.Item。">
        <Form
          onFinish={(values: { count: number }) => {
            setFormValue(String(values.count));
          }}
        >
          <Form.Item name="count" label="购买数量" initialValue={1}>
            <QuantityInput max={10} />
          </Form.Item>
          <Button htmlType="submit">提交数量</Button>
        </Form>
        <Typography.Text>提交结果：{formValue}</Typography.Text>
      </Scene>
    </Space>
  );
};
