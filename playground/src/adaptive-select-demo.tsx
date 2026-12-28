import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { Button, Form, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const fruitOptions = [
  { value: 'apple', label: '苹果' },
  { value: 'banana', label: '香蕉' },
  { value: 'orange', label: '橙子' },
  { value: 'grape', label: '葡萄' },
  { value: 'peach', label: '桃子' },
];

const groupedOptions = [
  {
    label: '水果',
    options: [
      { value: 'apple', label: '苹果' },
      { value: 'banana', label: '香蕉' },
    ],
  },
  {
    label: '蔬菜',
    options: [
      { value: 'tomato', label: '番茄' },
      { value: 'carrot', label: '胡萝卜' },
    ],
  },
];

const cityOptions = Array.from({ length: 24 }, (_, index) => ({
  value: `city-${index + 1}`,
  label: `城市 ${index + 1}`,
}));

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

/** 演示 AdaptiveSelect 的单选、搜索、多选、分组、禁用、长列表和表单。 */
export const AdaptiveSelectDemo: FC = () => {
  const [fruit, setFruit] = useState<string>();
  const [controlled, setControlled] = useState('banana');
  const [formValue, setFormValue] = useState('尚未提交');

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        PC 使用下拉，H5 使用底部抽屉。选中项右侧显示打勾。可用上方「端」切换查看。
      </Typography.Text>
      <Scene title="单选" desc="默认水果列表，选中后显示当前值。">
        <AdaptiveSelect
          placeholder="选择水果"
          style={{ width: 240 }}
          title="选择水果"
          options={fruitOptions}
          value={fruit}
          onChange={setFruit}
        />
        <Typography.Text>当前：{fruit ?? '未选择'}</Typography.Text>
      </Scene>
      <Scene title="可搜索" desc="PC 在下拉里搜索；H5 在抽屉顶部过滤选项。">
        <AdaptiveSelect
          showSearch
          optionFilterProp="label"
          placeholder="搜索水果"
          style={{ width: 240 }}
          title="搜索水果"
          options={fruitOptions}
        />
      </Scene>
      <Scene title="多选" desc="可同时选多项。H5 需点确定后提交。">
        <AdaptiveSelect
          mode="multiple"
          allowClear
          placeholder="选择多种水果"
          style={{ width: 320, maxWidth: '100%' }}
          title="选择多种水果"
          options={fruitOptions}
        />
      </Scene>
      <Scene title="可清空" desc="选中后可一键清空。">
        <AdaptiveSelect
          allowClear
          defaultValue="orange"
          placeholder="选择水果"
          style={{ width: 240 }}
          title="选择水果"
          options={fruitOptions}
        />
      </Scene>
      <Scene title="受控" desc="外部状态驱动当前值。">
        <Space wrap>
          <AdaptiveSelect
            value={controlled}
            style={{ width: 240 }}
            title="选择水果"
            options={fruitOptions}
            onChange={setControlled}
          />
          <Button onClick={() => setControlled('apple')}>设为苹果</Button>
        </Space>
        <Typography.Text>当前：{controlled}</Typography.Text>
      </Scene>
      <Scene title="禁用" desc="整控件不可打开。">
        <AdaptiveSelect
          disabled
          defaultValue="grape"
          style={{ width: 240 }}
          title="选择水果"
          options={fruitOptions}
        />
      </Scene>
      <Scene title="禁用选项" desc="葡萄不可选。">
        <AdaptiveSelect
          placeholder="选择水果"
          style={{ width: 240 }}
          title="选择水果"
          options={fruitOptions.map((option) =>
            option.value === 'grape' ? { ...option, disabled: true } : option,
          )}
        />
      </Scene>
      <Scene title="分组" desc="按水果、蔬菜分组。H5 会摊平成列表。">
        <AdaptiveSelect
          placeholder="选择食材"
          style={{ width: 240 }}
          title="选择食材"
          options={groupedOptions}
        />
      </Scene>
      <Scene title="长列表" desc="选项较多时，H5 列表内部滚动，打开后滚到已选项。">
        <AdaptiveSelect
          showSearch
          optionFilterProp="label"
          defaultValue="city-18"
          placeholder="选择城市"
          style={{ width: 240 }}
          title="选择城市"
          options={cityOptions}
        />
      </Scene>
      <Scene title="自定义抽屉文案" desc="H5 可覆盖标题、确定和取消文字。">
        <AdaptiveSelect
          placeholder="选择水果"
          style={{ width: 240 }}
          title="挑一个水果"
          okText="就这个"
          cancelText="先不选"
          options={fruitOptions}
        />
      </Scene>
      <Scene title="表单" desc="可直接放进 Form.Item。">
        <Form
          onFinish={(values: { fruit: string }) => {
            setFormValue(values.fruit);
          }}
        >
          <Form.Item name="fruit" label="水果" rules={[{ required: true }]}>
            <AdaptiveSelect
              placeholder="选择水果"
              style={{ width: 240 }}
              title="选择水果"
              options={fruitOptions}
            />
          </Form.Item>
          <Button htmlType="submit">提交水果</Button>
        </Form>
        <Typography.Text>提交结果：{formValue}</Typography.Text>
      </Scene>
    </Space>
  );
};
