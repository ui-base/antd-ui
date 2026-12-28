import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { TiptapEditor } from '../src/index.ts';

test('可渲染占位组件', () => {
  const { container } = render(<TiptapEditor />);
  expect(container).toBeTruthy();
});
