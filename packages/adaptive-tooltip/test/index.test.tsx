import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { AdaptiveTooltip } from '../src/index.ts';

test('透传 children', () => {
  render(<AdaptiveTooltip title="说明">目标</AdaptiveTooltip>);
  expect(screen.getByText('目标')).toBeInTheDocument();
});
