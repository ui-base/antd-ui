import { describe, expect, test } from 'vitest';
import {
  DEFAULT_FORMATS,
  formatsToAccept,
  isAcceptedFile,
  resolveAccept,
} from '../src/formats.ts';

describe('formats', () => {
  test('默认 accept 覆盖 jpg jpeg png gif webp', () => {
    const accept = resolveAccept({});
    expect(DEFAULT_FORMATS).toEqual(['jpg', 'jpeg', 'png', 'gif', 'webp']);
    expect(accept).toContain('.jpg');
    expect(accept).toContain('.jpeg');
    expect(accept).toContain('.png');
    expect(accept).toContain('.gif');
    expect(accept).toContain('.webp');
    expect(accept).toContain('image/jpeg');
    expect(accept).toContain('image/png');
    expect(accept).toContain('image/gif');
    expect(accept).toContain('image/webp');
  });

  test('formats 可生成 accept，accept 优先', () => {
    expect(formatsToAccept(['png', 'webp'])).toBe('.png,image/png,.webp,image/webp');
    expect(resolveAccept({ formats: ['gif'], accept: 'image/webp' })).toBe('image/webp');
  });

  test('按 MIME 和扩展名判断是否允许', () => {
    const accept = resolveAccept({});
    expect(isAcceptedFile(new File(['a'], 'a.jpg', { type: 'image/jpeg' }), accept)).toBe(
      true,
    );
    expect(
      isAcceptedFile(new File(['a'], 'a.jpeg', { type: 'image/jpeg' }), accept),
    ).toBe(true);
    expect(isAcceptedFile(new File(['a'], 'a.gif', { type: 'image/gif' }), accept)).toBe(
      true,
    );
    expect(
      isAcceptedFile(new File(['a'], 'a.webp', { type: 'image/webp' }), accept),
    ).toBe(true);
    expect(isAcceptedFile(new File(['a'], 'a.bmp', { type: 'image/bmp' }), accept)).toBe(
      false,
    );
    expect(isAcceptedFile(new File(['a'], 'a.png', { type: '' }), accept)).toBe(true);
  });
});
