import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { CropUpload } from '../src/index.ts';

test('可渲染占位组件', () => {
  const { container } = render(<CropUpload />);
  expect(container).toBeTruthy();
});
