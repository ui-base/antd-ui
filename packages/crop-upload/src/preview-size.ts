const DEFAULT_PREVIEW_SIZE = 102;

/** 解析预览宽高。只传一边时另一边取相同值。 */
export function resolvePreviewSize(options: {
  width?: number;
  height?: number;
  size?: number;
  fallbackWidth?: number;
  fallbackHeight?: number;
}): { width: number; height: number } {
  const fallbackWidth = options.fallbackWidth ?? DEFAULT_PREVIEW_SIZE;
  const fallbackHeight = options.fallbackHeight ?? DEFAULT_PREVIEW_SIZE;
  const width =
    options.width ??
    options.size ??
    (options.height != null ? options.height : fallbackWidth);
  const height =
    options.height ??
    options.size ??
    (options.width != null ? options.width : fallbackHeight);
  return { width, height };
}
