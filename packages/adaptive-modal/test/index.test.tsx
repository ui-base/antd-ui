import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { AdaptiveModal } from '../src/index.ts';

test('可渲染占位组件', () => {
  const { container } = render(<AdaptiveModal open title="标题" />);
  expect(container).toBeTruthy();
});
