import { renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';
import { useNotice } from '../src/index.ts';

test('返回命令式反馈方法', () => {
  const { result } = renderHook(() => useNotice());
  expect(typeof result.current.alert).toBe('function');
  expect(typeof result.current.confirm).toBe('function');
  expect(typeof result.current.toast).toBe('function');
  expect(typeof result.current.notification).toBe('function');
});
