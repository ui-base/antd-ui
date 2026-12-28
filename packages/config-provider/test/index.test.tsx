import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ConfigProvider } from '../src/index.ts';

test('透传 children', () => {
  render(
    <ConfigProvider>
      <span>ready</span>
    </ConfigProvider>,
  );
  expect(screen.getByText('ready')).toBeInTheDocument();
});
