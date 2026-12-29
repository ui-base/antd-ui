/** @vitest-environment node */

import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { usePageLock } from '../src/index';

function Probe() {
  usePageLock(true);
  return <span>弹层</span>;
}

describe('SSR', () => {
  test('无 DOM 时可渲染', () => {
    expect(typeof document).toBe('undefined');
    expect(renderToString(<Probe />)).toContain('弹层');
  });
});
