import type { EditorOptions } from '@tiptap/react';
import {
  isPasteImageOnlyHtml,
  pastedHtmlContainsImages,
  transformPastedEditorHtml,
} from '../html/paste-html.ts';

export type TiptapImageUploadHandlers = {
  uploadImage: (file: File) => Promise<string>;
  /** 通过 URL 导入图片（前端 fetch 后上传；失败时可返回原 URL） */
  uploadImageFromUrl?: (url: string) => Promise<string>;
  onUploadError: (message: string) => void;
  /** 判断图片 URL 是否已是本站资源，无需重复上传 */
  isUploadedImageUrl?: (src: string) => boolean;
  errorMessages?: {
    uploadFailed: string;
    invalidFileType: string;
  };
};

/** 提取主域名，用于判断资源是否属于同一站点 */
export function getMainDomain(hostname: string): string {
  const normalized = hostname.trim().toLowerCase();
  if (
    !normalized ||
    normalized === 'localhost' ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(normalized)
  ) {
    return normalized;
  }

  const parts = normalized.split('.').filter(Boolean);
  if (parts.length <= 2) return normalized;
  return parts.slice(-2).join('.');
}

/** 判断图片 URL 是否已属于当前站点（按 location.href 主域名匹配，含子域） */
export function isOwnDomainImageUrl(src: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const imageDomain = getMainDomain(new URL(src, window.location.origin).hostname);
    const ownDomain = getMainDomain(new URL(window.location.href).hostname);
    return imageDomain === ownDomain;
  } catch {
    return false;
  }
}

type EditorProps = NonNullable<EditorOptions['editorProps']>;
type EditorView = Parameters<NonNullable<EditorProps['handlePaste']>>[0];
type EditorLike = Pick<EditorView, 'state' | 'dispatch'>;

function readImageFileDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to read image dimensions'));
    };
    img.src = url;
  });
}

async function resolveImageDisplaySize(
  editorLike: EditorLike,
  file: File,
): Promise<{ width: number; height: number }> {
  try {
    const { width, height } = await readImageFileDimensions(file);
    const dom = (editorLike as EditorView).dom as HTMLElement | undefined;
    const maxWidth = dom?.clientWidth || 640;
    if (width <= maxWidth) {
      return { width, height };
    }
    return {
      width: maxWidth,
      height: Math.round((height * maxWidth) / width),
    };
  } catch {
    return { width: 320, height: 180 };
  }
}

function findImagePosByUploadId(
  doc: EditorView['state']['doc'],
  uploadId: string,
): number | null {
  let found: number | null = null;
  doc.descendants((node, pos) => {
    if (node.type.name === 'image' && node.attrs['uploadId'] === uploadId) {
      found = pos;
      return false;
    }
    return undefined;
  });
  return found;
}

export async function uploadTiptapImage(
  editorLike: EditorLike,
  file: File,
  handlers: TiptapImageUploadHandlers,
  options?: { pos?: number; replaceSelection?: boolean },
): Promise<number | undefined> {
  const uploadId = crypto.randomUUID();
  const previewSrc = URL.createObjectURL(file);
  const size = await resolveImageDisplaySize(editorLike, file);

  const imageType = editorLike.state.schema.nodes['image'];
  if (!imageType) {
    URL.revokeObjectURL(previewSrc);
    return;
  }

  const placeholder = imageType.create({
    src: previewSrc,
    uploading: true,
    uploadId,
    width: size.width,
    height: size.height,
  });

  let nextPos: number | undefined;
  if (options?.replaceSelection) {
    editorLike.dispatch(editorLike.state.tr.replaceSelectionWith(placeholder));
    nextPos = editorLike.state.selection.from;
  } else {
    const insertPos = options?.pos ?? editorLike.state.selection.from;
    editorLike.dispatch(editorLike.state.tr.insert(insertPos, placeholder));
    nextPos = insertPos + placeholder.nodeSize;
  }

  try {
    const src = await handlers.uploadImage(file);
    const pos = findImagePosByUploadId(editorLike.state.doc, uploadId);
    if (pos !== null) {
      const node = editorLike.state.doc.nodeAt(pos);
      if (node) {
        editorLike.dispatch(
          editorLike.state.tr.setNodeMarkup(pos, undefined, {
            ...node.attrs,
            src,
            uploading: false,
            uploadId: null,
          }),
        );
      }
    }
    return nextPos;
  } catch {
    const pos = findImagePosByUploadId(editorLike.state.doc, uploadId);
    if (pos !== null) {
      const node = editorLike.state.doc.nodeAt(pos);
      if (node) {
        editorLike.dispatch(editorLike.state.tr.delete(pos, pos + node.nodeSize));
      }
    }
    handlers.onUploadError(handlers.errorMessages?.uploadFailed ?? 'Image upload failed');
    return undefined;
  } finally {
    URL.revokeObjectURL(previewSrc);
  }
}

export async function uploadTiptapImages(
  editorLike: EditorLike,
  files: File[],
  handlers: TiptapImageUploadHandlers,
  insertPos?: number,
) {
  const replaceSelection = insertPos === undefined && files.length === 1;
  let pos = insertPos;

  for (const [i, file] of files.entries()) {
    if (!file.type.startsWith('image/')) {
      handlers.onUploadError(
        handlers.errorMessages?.invalidFileType ?? 'Invalid image file',
      );
      continue;
    }

    const nextPos = await uploadTiptapImage(editorLike, file, handlers, {
      pos,
      replaceSelection: replaceSelection && i === 0,
    });
    if (nextPos !== undefined) {
      pos = nextPos;
    }
  }
}

function needsImageUpload(src: string, handlers: TiptapImageUploadHandlers): boolean {
  if (!src) return false;
  const isUploaded = handlers.isUploadedImageUrl ?? isOwnDomainImageUrl;
  return !isUploaded(src);
}

function dataUrlToFile(src: string): File | null {
  const match = /^data:([^;,]+)(?:;[^,]*)?;base64,(.+)$/i.exec(src);
  if (!match) return null;

  const mime = match[1]?.toLowerCase() ?? 'image/png';
  if (!mime.startsWith('image/')) return null;

  const binary = atob(match[2] ?? '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  const extension = mime.split('/')[1] || 'png';
  return new File([bytes], `pasted-image.${extension}`, { type: mime });
}

async function resolveUploadedImageSrc(
  src: string,
  handlers: TiptapImageUploadHandlers,
): Promise<string> {
  const dataFile = dataUrlToFile(src);
  if (dataFile) return handlers.uploadImage(dataFile);

  if (handlers.uploadImageFromUrl) {
    const origin =
      typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
    return handlers.uploadImageFromUrl(new URL(src, origin).href);
  }
  return src;
}

async function uploadTiptapImageAtPos(
  editorLike: EditorLike,
  pos: number,
  handlers: TiptapImageUploadHandlers,
  source: { file: File } | { src: string },
): Promise<void> {
  const node = editorLike.state.doc.nodeAt(pos);
  if (!node || node.type.name !== 'image') return;

  const uploadId = crypto.randomUUID();
  editorLike.dispatch(
    editorLike.state.tr.setNodeMarkup(pos, undefined, {
      ...node.attrs,
      uploading: true,
      uploadId,
    }),
  );

  try {
    const newSrc =
      'file' in source
        ? await handlers.uploadImage(source.file)
        : await resolveUploadedImageSrc(source.src, handlers);
    const currentPos = findImagePosByUploadId(editorLike.state.doc, uploadId);
    if (currentPos === null) return;

    const currentNode = editorLike.state.doc.nodeAt(currentPos);
    if (!currentNode) return;

    editorLike.dispatch(
      editorLike.state.tr.setNodeMarkup(currentPos, undefined, {
        ...currentNode.attrs,
        src: newSrc,
        uploading: false,
        uploadId: null,
      }),
    );
  } catch {
    const currentPos = findImagePosByUploadId(editorLike.state.doc, uploadId);
    if (currentPos === null) return;

    const currentNode = editorLike.state.doc.nodeAt(currentPos);
    if (!currentNode) return;

    editorLike.dispatch(
      editorLike.state.tr.setNodeMarkup(currentPos, undefined, {
        ...currentNode.attrs,
        uploading: false,
        uploadId: null,
      }),
    );
    handlers.onUploadError(handlers.errorMessages?.uploadFailed ?? 'Image upload failed');
  }
}

export async function reuploadExternalImagesInDocument(
  editorLike: EditorLike,
  handlers: TiptapImageUploadHandlers,
  clipboardFiles?: File[],
) {
  const pending: Array<{ pos: number; src: string }> = [];

  editorLike.state.doc.descendants((node, pos) => {
    if (node.type.name !== 'image') return;
    if (node.attrs['uploading'] === true) return;

    const src = node.attrs['src'] as string | undefined;
    if (!src || !needsImageUpload(src, handlers)) return;

    pending.push({ pos, src });
  });

  for (const [index, item] of pending.entries()) {
    const clipboardFile = clipboardFiles?.[index];
    await uploadTiptapImageAtPos(
      editorLike,
      item.pos,
      handlers,
      clipboardFile?.type.startsWith('image/')
        ? { file: clipboardFile }
        : { src: item.src },
    );
  }
}

function dedupeImageFiles(files: File[]): File[] {
  const seen = new Set<string>();
  const result: File[] = [];
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    const key = `${file.name}|${file.size}|${file.type}|${file.lastModified}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(file);
  }
  return result;
}

function getImageFilesFromClipboard(event: ClipboardEvent): File[] {
  const data = event.clipboardData;
  if (!data) return [];

  const fromFiles = dedupeImageFiles(Array.from(data.files));
  if (fromFiles.length > 0) return fromFiles;

  const fromItems: File[] = [];
  for (const item of data.items) {
    if (item.kind !== 'file' || !item.type.startsWith('image/')) continue;
    const file = item.getAsFile();
    if (file) fromItems.push(file);
  }
  return dedupeImageFiles(fromItems);
}

export function createTiptapImageEditorProps(
  getHandlers: () => TiptapImageUploadHandlers,
): Pick<EditorProps, 'handlePaste' | 'handleDrop' | 'transformPastedHTML'> {
  let pasteUploading = false;

  const runPasteUpload = (task: () => Promise<void>) => {
    if (pasteUploading) return;
    pasteUploading = true;
    void task().finally(() => {
      pasteUploading = false;
    });
  };

  return {
    transformPastedHTML(html) {
      return transformPastedEditorHtml(html);
    },
    handlePaste(view, event) {
      const html = event.clipboardData?.getData('text/html') ?? '';
      const files = getImageFilesFromClipboard(event);
      const hasRichHtml = html.trim().length > 0 && !isPasteImageOnlyHtml(html);

      if (files.length > 0 && !hasRichHtml) {
        event.preventDefault();
        runPasteUpload(() => uploadTiptapImages(view, files, getHandlers()));
        return true;
      }

      if (hasRichHtml && (pastedHtmlContainsImages(html) || files.length > 0)) {
        setTimeout(() => {
          if (pastedHtmlContainsImages(html)) {
            void reuploadExternalImagesInDocument(
              view,
              getHandlers(),
              files.length > 0 ? files : undefined,
            );
            return;
          }
          runPasteUpload(() => uploadTiptapImages(view, files, getHandlers()));
        }, 0);
      }

      return false;
    },
    handleDrop(view, event, _slice, moved) {
      if (moved) return false;

      const dataTransfer = event.dataTransfer;
      if (!dataTransfer) return false;

      const files = Array.from(dataTransfer.files).filter((file) =>
        file.type.startsWith('image/'),
      );
      if (files.length === 0) return false;

      event.preventDefault();

      const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
      void uploadTiptapImages(view, files, getHandlers(), coords?.pos);

      return true;
    },
  };
}
