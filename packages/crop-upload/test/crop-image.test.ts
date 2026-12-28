import { afterEach, describe, expect, test, vi } from 'vitest';
import { cropImageFile } from '../src/crop-image.ts';

class MockImage {
  decoding = 'async';
  naturalWidth = 100;
  naturalHeight = 80;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) {
    queueMicrotask(() => this.onload?.());
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('cropImageFile', () => {
  test('按最长边缩小并导出 JPEG', async () => {
    vi.stubGlobal('Image', MockImage);

    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
      imageSmoothingEnabled: false,
      imageSmoothingQuality: 'low',
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
      this: HTMLCanvasElement,
      callback,
    ) {
      callback(new Blob(['jpeg'], { type: 'image/jpeg' }));
    });

    const file = await cropImageFile(
      'blob:source',
      { x: 0, y: 0, width: 80, height: 80 },
      new File(['src'], 'avatar.png', { type: 'image/png' }),
      0.9,
      40,
    );

    expect(file).toBeInstanceOf(File);
    expect(file.name).toBe('avatar.jpg');
    expect(file.type).toBe('image/jpeg');
    expect(drawImage).toHaveBeenCalled();
    const canvas = drawImage.mock.instances[0] as unknown;
    void canvas;
  });
});
