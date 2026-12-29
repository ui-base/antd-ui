import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { QuantityInput } from '../src/index';
import { zh } from '../src/i18n/locales/zh-cn';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

describe('QuantityInput', () => {
  test('默认渲染数量 1，减号在下限禁用', () => {
    render(
      <Wrapper>
        <QuantityInput />
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue('1');
    expect(screen.getByRole('button', { name: '减少数量' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '增加数量' })).toBeEnabled();
  });

  test('点击加减会按步进改数量', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <QuantityInput defaultValue={2} max={4} onChange={onChange} />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '增加数量' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('spinbutton')).toHaveValue('3');

    await user.click(screen.getByRole('button', { name: '增加数量' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(screen.getByRole('button', { name: '增加数量' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '减少数量' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  test('失焦时按步进对齐并夹到上限', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <QuantityInput defaultValue={2} min={2} step={2} max={9} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, '7');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('8');
    });
    expect(onChange).toHaveBeenLastCalledWith(8);

    await user.clear(screen.getByRole('spinbutton'));
    await user.type(screen.getByRole('spinbutton'), '15');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('8');
    });
    expect(onChange).toHaveBeenLastCalledWith(8);
  });

  test('清空后失焦回到最近一次有效值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <QuantityInput defaultValue={3} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.tab();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('3');
    });
  });

  test('禁用时不能改数量', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <QuantityInput defaultValue={2} disabled onChange={onChange} />
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '增加数量' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  test('Form 未设 initialValue 时提交默认数量', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <Form.Item name="count" label="数量">
            <QuantityInput max={5} />
          </Form.Item>
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue('1');
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({ count: 1 });
    });
  });

  test('可放进 Form.Item 并提交', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <Form.Item name="count" label="数量" initialValue={1}>
            <QuantityInput max={5} />
          </Form.Item>
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '增加数量' }));
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({ count: 2 });
    });
  });

  test('H5 跟随全局默认尺寸，不单独改成 large', () => {
    const { container } = render(
      <Wrapper isMobile>
        <QuantityInput />
      </Wrapper>,
    );

    expect(container.querySelector('.antd-ui-quantity-input-mobile')).toBeNull();
    expect(container.querySelector('.ant-btn-lg')).toBeNull();
    expect(container.querySelector('.ant-input-number-lg')).toBeNull();
  });

  test('点击控件不会冒泡到外层', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Wrapper>
        <div onClick={onClick}>
          <QuantityInput defaultValue={2} />
        </div>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '增加数量' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('i18n', () => {
  test('语言包键与母本一致', () => {
    const modules = import.meta.glob('../src/i18n/locales/*.ts', { eager: true });
    const expectedKeys = Object.keys(zh).sort();

    for (const [path, mod] of Object.entries(modules)) {
      const pack = path.endsWith('zh-cn.ts')
        ? (mod as { zh: typeof zh }).zh
        : path.endsWith('en-us.ts')
          ? (mod as { en: typeof zh }).en
          : (mod as { default: typeof zh }).default;
      expect(Object.keys(pack).sort(), path).toEqual(expectedKeys);
    }
  });
});
