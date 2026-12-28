import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { CropUploadFormItem } from '../src/index.ts';

test('可渲染占位组件', () => {
  const { container } = render(<CropUploadFormItem name="cover" label="封面" />);
  expect(container).toBeTruthy();
});
