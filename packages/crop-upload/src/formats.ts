import type { CropUploadFormat } from './types.ts';

/** 未指定格式时允许 jpg / jpeg / png / gif / webp。 */
export const DEFAULT_FORMATS: CropUploadFormat[] = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

const FORMAT_ACCEPT: Record<CropUploadFormat, string[]> = {
  jpg: ['.jpg', 'image/jpeg'],
  jpeg: ['.jpeg', 'image/jpeg'],
  png: ['.png', 'image/png'],
  gif: ['.gif', 'image/gif'],
  webp: ['.webp', 'image/webp'],
  bmp: ['.bmp', 'image/bmp'],
  svg: ['.svg', 'image/svg+xml'],
};

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

/** 把图片格式转成 `Upload` 的 `accept`。 */
export function formatsToAccept(formats: readonly CropUploadFormat[]): string {
  const tokens: string[] = [];
  for (const format of formats) {
    const accept = FORMAT_ACCEPT[format];
    if (accept) tokens.push(...accept);
  }
  return unique(tokens).join(',');
}

/** 解析最终 `accept`。传入 `accept` 时优先使用；否则按 `formats` 生成。 */
export function resolveAccept(options: {
  accept?: string;
  formats?: readonly CropUploadFormat[];
}): string {
  if (options.accept) return options.accept;
  const formats =
    options.formats && options.formats.length > 0 ? options.formats : DEFAULT_FORMATS;
  return formatsToAccept(formats);
}

function normalizeMime(type: string): string {
  const mime = type.trim().toLowerCase();
  return mime === 'image/jpg' ? 'image/jpeg' : mime;
}

function fileExt(name: string): string {
  const index = name.lastIndexOf('.');
  return index >= 0 ? name.slice(index).toLowerCase() : '';
}

function isJpegExt(ext: string): boolean {
  return ext === '.jpg' || ext === '.jpeg';
}

/** 文件是否匹配当前 `accept`。 */
export function isAcceptedFile(file: File, accept: string): boolean {
  const tokens = accept
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const mime = normalizeMime(file.type);
  const ext = fileExt(file.name);

  return tokens.some((token) => {
    if (token === '*/*') return true;
    if (token.endsWith('/*')) {
      return !!mime && mime.startsWith(token.slice(0, -1));
    }
    if (token.startsWith('.')) {
      if (ext === token) return true;
      return isJpegExt(token) && isJpegExt(ext);
    }
    return !!mime && mime === normalizeMime(token);
  });
}
