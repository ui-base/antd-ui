import Youtube, {
  getEmbedUrlFromYoutubeUrl,
  type GetEmbedUrlOptions,
} from '@tiptap/extension-youtube';
import { mergeAttributes, ResizableNodeView } from '@tiptap/react';

const YOUTUBE_RESIZE_DIRECTIONS = [
  'bottom-left',
  'bottom-right',
  'top-left',
  'top-right',
] as const;

type YoutubeExtensionOptions = {
  allowFullscreen: boolean;
  autoplay: boolean;
  ccLanguage?: string;
  ccLoadPolicy?: boolean;
  controls: boolean;
  disableKBcontrols: boolean;
  enableIFrameApi: boolean;
  endTime: number;
  interfaceLanguage?: string;
  ivLoadPolicy: number;
  loop: boolean;
  modestBranding: boolean;
  nocookie: boolean;
  origin: string;
  playlist: string;
  progressBarColor?: string;
  rel: number;
  HTMLAttributes: Record<string, unknown>;
};

function toEmbedOptions(
  options: YoutubeExtensionOptions,
  src: string,
  start: number,
): GetEmbedUrlOptions {
  return {
    url: src,
    allowFullscreen: options.allowFullscreen,
    autoplay: options.autoplay,
    ccLanguage: options.ccLanguage,
    ccLoadPolicy: options.ccLoadPolicy,
    controls: options.controls,
    disableKBcontrols: options.disableKBcontrols,
    enableIFrameApi: options.enableIFrameApi,
    endTime: options.endTime,
    interfaceLanguage: options.interfaceLanguage,
    ivLoadPolicy: options.ivLoadPolicy,
    loop: options.loop,
    modestBranding: options.modestBranding,
    nocookie: options.nocookie,
    origin: options.origin,
    playlist: options.playlist,
    progressBarColor: options.progressBarColor,
    startAt: start,
    rel: options.rel,
  };
}

function applyYoutubeElementSize(el: HTMLElement, attrs: Record<string, unknown>) {
  const { width, height } = attrs;
  if (width != null && height != null) {
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
  } else {
    el.style.removeProperty('width');
    el.style.removeProperty('height');
  }
}

function applyYoutubeContainerAlign(
  container: HTMLElement,
  attrs: Record<string, unknown>,
) {
  const align = attrs['textAlign'];
  if (align === 'center') {
    container.style.display = 'block';
    container.style.marginLeft = 'auto';
    container.style.marginRight = 'auto';
  } else if (align === 'right') {
    container.style.display = 'block';
    container.style.marginLeft = 'auto';
    container.style.marginRight = '0';
  } else {
    container.style.removeProperty('display');
    container.style.marginLeft = '';
    container.style.marginRight = '';
  }
}

/** 修复 ResizableNodeView 未在 mousedown 时读取 shiftKey 的问题 */
function attachResizeShiftKeySync(nodeView: ResizableNodeView, container: HTMLElement) {
  const resizable = nodeView as unknown as { isShiftKeyPressed: boolean };

  const syncShift = (shiftKey: boolean) => {
    resizable.isShiftKeyPressed = shiftKey;
  };

  const onMouseDown = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.dataset['resizeHandle']) return;
    if (!container.contains(target)) return;
    syncShift(event.shiftKey);
  };

  const onMouseMove = (event: MouseEvent) => {
    if (container.dataset['resizeState'] !== 'true') return;
    syncShift(event.shiftKey);
  };

  document.addEventListener('mousedown', onMouseDown, true);
  document.addEventListener('mousemove', onMouseMove);

  return () => {
    document.removeEventListener('mousedown', onMouseDown, true);
    document.removeEventListener('mousemove', onMouseMove);
  };
}

function buildYoutubeDivStyle(attrs: Record<string, unknown>): string | undefined {
  const styles: string[] = [];
  const { width, height, textAlign } = attrs;

  if (width != null) styles.push(`width: ${width}px`);
  if (height != null) styles.push(`height: ${height}px`);

  if (textAlign === 'center') {
    styles.push('display: block', 'margin-left: auto', 'margin-right: auto');
  } else if (textAlign === 'right') {
    styles.push('display: block', 'margin-left: auto', 'margin-right: 0');
  }

  return styles.length > 0 ? styles.join('; ') : undefined;
}

/** 支持对齐与拖拽缩放的 YouTube 嵌入节点 */
export const TiptapYoutube = Youtube.extend({
  selectable: true,

  addOptions() {
    const parent = this.parent?.();
    if (!parent) {
      throw new Error('TiptapYoutube requires parent options');
    }
    return {
      ...parent,
      resize: {
        enabled: true,
        directions: YOUTUBE_RESIZE_DIRECTIONS,
        minWidth: 200,
        minHeight: 112,
        alwaysPreserveAspectRatio: false,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-youtube-video]',
        getAttrs: (element) => {
          const el = element as HTMLElement;
          const iframe = el.querySelector('iframe');
          const style = el.getAttribute('style') ?? '';
          const marginLeftAuto = /margin-left:\s*auto/.test(style);
          const marginRightAuto = /margin-right:\s*auto/.test(style);
          const marginRightZero = /margin-right:\s*0(?:px)?/.test(style);
          const textAlign =
            marginLeftAuto && marginRightAuto
              ? 'center'
              : marginLeftAuto && marginRightZero
                ? 'right'
                : undefined;
          const widthMatch = style.match(/width:\s*(\d+)px/);
          const heightMatch = style.match(/height:\s*(\d+)px/);

          return {
            src: iframe?.getAttribute('src') ?? null,
            ...(widthMatch ? { width: Number(widthMatch[1]) } : {}),
            ...(heightMatch ? { height: Number(heightMatch[1]) } : {}),
            ...(textAlign ? { textAlign } : {}),
          };
        },
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const { src, start, width, height, style, ...rest } = HTMLAttributes;
    const options = this.options as YoutubeExtensionOptions;
    const embedUrl = getEmbedUrlFromYoutubeUrl(
      toEmbedOptions(options, String(src ?? ''), Number(start ?? 0)),
    );

    // textAlign 存在 node.attrs；TextAlign 扩展只会把它写成 style="text-align: …"
    const textAlign = node.attrs['textAlign'] as string | undefined;
    const alignStyle = buildYoutubeDivStyle({ width, height, textAlign });
    const inheritedStyle =
      typeof style === 'string'
        ? style
            .split(';')
            .map((part) => part.trim())
            .filter((part) => part && !/^text-align:/i.test(part))
            .join('; ')
        : '';
    const divStyle = [inheritedStyle, alignStyle].filter(Boolean).join('; ') || undefined;

    return [
      'div',
      {
        'data-youtube-video': '',
        ...(divStyle ? { style: divStyle } : {}),
      },
      [
        'iframe',
        mergeAttributes(options.HTMLAttributes, rest, {
          src: embedUrl,
          width,
          height,
          allowfullscreen: options.allowFullscreen,
        }),
      ],
    ];
  },

  addNodeView() {
    const resize = (this.options as { resize?: { enabled?: boolean } }).resize;
    if (!resize?.enabled || typeof document === 'undefined') {
      return null;
    }

    const { minWidth, minHeight, alwaysPreserveAspectRatio } = resize as {
      minWidth: number;
      minHeight: number;
      alwaysPreserveAspectRatio: boolean;
    };

    return ({ node, getPos, HTMLAttributes, editor }) => {
      const options = this.options as YoutubeExtensionOptions;
      const videoEl = document.createElement('div');
      videoEl.setAttribute('data-youtube-video', '');
      videoEl.style.position = 'relative';
      videoEl.style.overflow = 'hidden';
      videoEl.style.borderRadius = '8px';
      videoEl.style.background = '#000';

      const iframe = document.createElement('iframe');
      const attrs = mergeAttributes(
        options.HTMLAttributes,
        HTMLAttributes,
        node.attrs as Record<string, unknown>,
      );
      const embedUrl = getEmbedUrlFromYoutubeUrl(
        toEmbedOptions(options, String(attrs['src'] ?? ''), Number(attrs['start'] ?? 0)),
      );
      iframe.src = embedUrl ?? '';
      iframe.style.position = 'absolute';
      iframe.style.inset = '0';
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = '0';
      if (options.allowFullscreen) {
        iframe.setAttribute('allowfullscreen', '');
      }

      const clickShield = document.createElement('div');
      clickShield.setAttribute('data-youtube-edit-overlay', '');
      clickShield.setAttribute('aria-hidden', 'true');

      videoEl.appendChild(iframe);
      videoEl.appendChild(clickShield);

      const nodeView = new ResizableNodeView({
        element: videoEl,
        editor,
        node,
        getPos,
        onResize: (w, h) => {
          applyYoutubeElementSize(videoEl, { width: w, height: h });
        },
        onCommit: (w, h) => {
          const pos = getPos();
          if (pos === undefined) return;
          editor
            .chain()
            .setNodeSelection(pos)
            .updateAttributes(this.name, { width: w, height: h })
            .run();
        },
        onUpdate: (updatedNode) => {
          if (updatedNode.type !== node.type) return false;

          const nextAttrs = mergeAttributes(
            options.HTMLAttributes,
            updatedNode.attrs as Record<string, unknown>,
          );
          applyYoutubeElementSize(videoEl, nextAttrs);
          applyYoutubeContainerAlign(nodeView.dom, nextAttrs);

          const nextEmbed = getEmbedUrlFromYoutubeUrl(
            toEmbedOptions(
              options,
              String(nextAttrs['src'] ?? ''),
              Number(nextAttrs['start'] ?? 0),
            ),
          );
          if (nextEmbed) iframe.src = nextEmbed;

          return true;
        },
        options: {
          directions: [...YOUTUBE_RESIZE_DIRECTIONS],
          min: { width: minWidth, height: minHeight },
          preserveAspectRatio: alwaysPreserveAspectRatio === true,
        },
      });

      applyYoutubeElementSize(videoEl, attrs);
      applyYoutubeContainerAlign(nodeView.dom, attrs);

      const detachShiftSync = attachResizeShiftKeySync(nodeView, nodeView.dom);

      const selectVideo = () => {
        const pos = getPos();
        if (pos === undefined) return;
        editor.chain().focus().setNodeSelection(pos).run();
      };
      nodeView.dom.addEventListener('click', selectVideo);

      const originalDestroy = nodeView.destroy?.bind(nodeView);
      nodeView.destroy = () => {
        nodeView.dom.removeEventListener('click', selectVideo);
        detachShiftSync();
        originalDestroy?.();
      };

      return nodeView;
    };
  },
});
