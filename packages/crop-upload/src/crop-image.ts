import type { Area } from 'react-easy-crop';

const loadImage = (src: string) => {
  const image = new Image();
  image.decoding = 'async';
  return new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image load failed'));
    image.src = src;
  });
};

const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality: number) => {
  return new Promise<Blob>((resolve, reject) => {
    const finish = (blob: Blob | null) => {
      if (blob) {
        resolve(blob);
        return;
      }
      if (type !== 'image/jpeg') {
        canvas.toBlob(
          (fallback) => (fallback ? resolve(fallback) : reject(new Error('toBlob'))),
          'image/jpeg',
          quality,
        );
        return;
      }
      reject(new Error('toBlob'));
    };
    canvas.toBlob(finish, type, quality);
  });
};

/** 按像素裁剪区域导出 JPEG 文件；最长边超过 `maxSize` 时等比缩小。 */
export async function cropImageFile(
  src: string,
  pixelCrop: Area,
  source: File,
  quality: number,
  maxSize?: number,
): Promise<File> {
  const image = await loadImage(src);
  const sx = Math.max(0, Math.min(pixelCrop.x, image.naturalWidth - 1));
  const sy = Math.max(0, Math.min(pixelCrop.y, image.naturalHeight - 1));
  const sw = Math.max(1, Math.min(pixelCrop.width, image.naturalWidth - sx));
  const sh = Math.max(1, Math.min(pixelCrop.height, image.naturalHeight - sy));
  const scale = maxSize ? Math.min(1, maxSize / Math.max(sw, sh)) : 1;
  const width = Math.max(1, Math.round(sw * scale));
  const height = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);

  const blob = await canvasToBlob(canvas, 'image/jpeg', quality);
  const name = source.name.replace(/\.[^.]+$/, '') || 'image';
  return new File([blob], `${name}.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });
}
