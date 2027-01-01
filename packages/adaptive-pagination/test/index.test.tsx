import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { AdaptivePagination } from '../src/index';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

describe('AdaptivePagination', () => {
  test('PC 保持 antd 分页', () => {
    const { container } = render(
      <Wrapper>
        <AdaptivePagination total={86} />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-pagination')).not.toBeNull();
    expect(container.querySelector('.ant-pagination-center')).not.toBeNull();
    expect(container.querySelector('.antd-ui-adaptive-pagination-mobile')).toBeNull();
  });

  test('手机上只留左右箭头和页码', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptivePagination
          defaultCurrent={1}
          pageSize={10}
          total={35}
          onChange={onChange}
        />
      </Wrapper>,
    );

    expect(screen.getByText('1 / 4')).toBeInTheDocument();
    expect(screen.queryByText('共 35 条')).toBeNull();
    expect(screen.queryByRole('textbox', { name: '跳至' })).toBeNull();
    expect(screen.getByRole('button', { name: '上一页' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: '上一页' }).querySelector('.anticon-left'),
    ).not.toBeNull();
    expect(
      screen.getByRole('button', { name: '下一页' }).querySelector('.anticon-right'),
    ).not.toBeNull();
    await user.click(screen.getByRole('button', { name: '下一页' }));
    expect(onChange).toHaveBeenCalledWith(2, 10);
    expect(screen.getByText('2 / 4')).toBeInTheDocument();
  });

  test('手机上长按箭头展示提示，且不翻页', async () => {
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptivePagination
          defaultCurrent={1}
          pageSize={10}
          total={35}
          onChange={onChange}
        />
      </Wrapper>,
    );

    const next = screen.getByRole('button', { name: '下一页' });
    fireEvent.pointerDown(next, { button: 0, pointerId: 1, pointerType: 'touch' });
    await act(async () => {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 520);
      });
    });
    expect(await screen.findByRole('tooltip')).toHaveTextContent('下一页');

    fireEvent.pointerUp(next, { button: 0, pointerId: 1, pointerType: 'touch' });
    fireEvent.click(next);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText('1 / 4')).toBeInTheDocument();
  });

  test('手机上未传 showSizeChanger 时，总数超过 50 显示每页条数', () => {
    render(
      <Wrapper isMobile>
        <AdaptivePagination pageSize={10} total={86} />
      </Wrapper>,
    );

    expect(screen.getByText('1 / 9')).toBeInTheDocument();
    expect(screen.getByText('10 条/页')).toBeInTheDocument();
  });

  test('手机上传入 showSizeChanger 后显示每页条数', () => {
    render(
      <Wrapper isMobile>
        <AdaptivePagination pageSize={10} total={35} showSizeChanger />
      </Wrapper>,
    );

    expect(screen.getByText('10 条/页')).toBeInTheDocument();
  });

  test('手机上传入 showQuickJumper 后可输入页码跳转', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptivePagination
          defaultCurrent={1}
          pageSize={10}
          total={86}
          showQuickJumper
          onChange={onChange}
        />
      </Wrapper>,
    );

    const input = screen.getByRole('textbox', { name: '跳至' });
    expect(input).toHaveValue('1');
    expect(screen.getByText('/')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, '4');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith(4, 10);
    expect(input).toHaveValue('4');
  });

  test('手机上跳页输入失焦后跳转', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptivePagination
          defaultCurrent={1}
          pageSize={10}
          total={35}
          showQuickJumper
          onChange={onChange}
        />
      </Wrapper>,
    );

    const input = screen.getByRole('textbox', { name: '跳至' });
    await user.clear(input);
    await user.type(input, '3');
    await user.tab();
    expect(onChange).toHaveBeenCalledWith(3, 10);
  });

  test('手机上 align 与电脑端一样生效', () => {
    const { container, rerender } = render(
      <Wrapper isMobile>
        <AdaptivePagination pageSize={10} total={35} />
      </Wrapper>,
    );

    expect(
      container.querySelector('.antd-ui-adaptive-pagination-mobile-center'),
    ).not.toBeNull();

    rerender(
      <Wrapper isMobile>
        <AdaptivePagination align="end" pageSize={10} total={35} />
      </Wrapper>,
    );

    expect(
      container.querySelector('.antd-ui-adaptive-pagination-mobile-end'),
    ).not.toBeNull();
  });

  test('手机上 hideOnSinglePage 时只有一页不渲染', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptivePagination hideOnSinglePage total={8} pageSize={10} />
      </Wrapper>,
    );

    expect(container.querySelector('.antd-ui-adaptive-pagination-mobile')).toBeNull();
  });
});
