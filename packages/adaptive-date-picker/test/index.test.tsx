import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveDatePicker, AdaptiveTimePicker } from '../src/index';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

describe('AdaptiveDatePicker', () => {
  test('桌面端仍使用 antd 面板', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile={false}>
        <AdaptiveDatePicker />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('请选择日期'));
    expect(document.querySelector('.ant-picker-dropdown')).toBeTruthy();
    expect(document.querySelector('.antd-ui-adaptive-date-picker-drawer')).toBeNull();
  });

  test('移动端打开底部抽屉，确认后提交', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveDatePicker
          defaultValue={dayjs('2026-12-01')}
          mobileDrawer={{ title: '选择日期' }}
          onChange={onChange}
        />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('请选择日期'));
    expect(await screen.findByRole('button', { name: '确定' })).toBeInTheDocument();
    expect(screen.getByText('选择日期')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-date-picker-panel')).toBeTruthy();
    expect(document.querySelector('.antd-ui-adaptive-date-picker-days')).toBeTruthy();
    expect(document.querySelector('.antd-ui-adaptive-date-picker-footer')).toBeTruthy();
    const css =
      document.getElementById('antd-ui-adaptive-date-picker-style')?.textContent ?? '';
    expect(css).toContain(
      'border-top: 1px solid var(--antd-ui-adaptive-date-picker-color-split, #f0f0f0)',
    );

    const day = [
      ...document.querySelectorAll<HTMLElement>('.antd-ui-adaptive-date-picker-cell'),
    ].find(
      (cell) =>
        cell.textContent === '15' &&
        !cell.classList.contains('is-out') &&
        !cell.hasAttribute('disabled'),
    );
    expect(day).toBeTruthy();
    await user.click(day!);
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalled();
    expect(dayjs(onChange.mock.calls[0]?.[0]).format('YYYY-MM-DD')).toBe('2026-12-15');
  });

  test('年份面板标题只显示年代范围', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveDatePicker
          defaultValue={dayjs('2026-12-01')}
          mobileDrawer={{ title: '选择日期' }}
        />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('请选择日期'));
    await user.click(screen.getByRole('button', { name: '选择年份' }));
    const title = document.querySelector('.antd-ui-adaptive-date-picker-header-title');
    expect(title?.textContent).toBe('2020-2029');
    expect(screen.queryByRole('button', { name: '选择月份' })).toBeNull();
  });

  test('区间面板在窄屏上下排列', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveDatePicker.RangePicker mobileDrawer={{ title: '选择区间' }} />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('开始日期'));
    const months = document.querySelectorAll('.antd-ui-adaptive-date-picker-month');
    expect(months).toHaveLength(2);
    const css =
      document.getElementById('antd-ui-adaptive-date-picker-style')?.textContent ?? '';
    expect(css).toContain('repeat(7, minmax(0, 1fr))');
    expect(css).toContain('width: 100%');
    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('100dvh');
  });

  test('移动端可清空已选日期', async () => {
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveDatePicker
          defaultValue={dayjs('2026-12-01')}
          allowClear
          onChange={onChange}
        />
      </Wrapper>,
    );

    const clear = document.querySelector('.ant-picker-clear');
    expect(clear).toBeTruthy();
    fireEvent.click(clear!);
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0]?.[0]).toBeNull();
  });
});

describe('AdaptiveTimePicker', () => {
  test('移动端打开时间面板，确认后提交', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTimePicker mobileDrawer={{ title: '选择时间' }} onChange={onChange} />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('请选择时间'));
    expect(await screen.findByRole('button', { name: '确定' })).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-date-picker-time')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: '此刻' }));
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalled();
    expect(dayjs(onChange.mock.calls[0]?.[0]).isValid()).toBe(true);
  });

  test('移动端点选小时后确认会提交', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTimePicker mobileDrawer={{ title: '选择时间' }} onChange={onChange} />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('请选择时间'));
    const hour = [
      ...document.querySelectorAll<HTMLElement>(
        '.antd-ui-adaptive-date-picker-time-column[aria-label="选择时"] .antd-ui-adaptive-date-picker-time-cell',
      ),
    ].find((cell) => cell.textContent === '10');
    expect(hour).toBeTruthy();
    await user.click(hour!);
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalled();
    expect(dayjs(onChange.mock.calls[0]?.[0]).hour()).toBe(10);
  });

  test('时间区间使用开始结束时间文案', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveTimePicker.RangePicker mobileDrawer={{ title: '选择时间区间' }} />
      </Wrapper>,
    );

    await user.click(screen.getByPlaceholderText('开始时间'));
    expect(screen.getByText('开始时间')).toBeInTheDocument();
    expect(screen.getByText('结束时间')).toBeInTheDocument();
    expect(screen.queryByText('开始日期')).toBeNull();
    const css =
      document.getElementById('antd-ui-adaptive-date-picker-style')?.textContent ?? '';
    expect(css).toContain('padding: 12px 16px');
  });
});
