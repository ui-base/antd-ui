import Image from '@tiptap/extension-image';
import { isAllowedUri } from '@tiptap/extension-link';
import { mergeAttributes, ResizableNodeView } from '@tiptap/react';

function readSafeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  return isAllowedUri(href) ? href : null;
}

function createImageUploadIndicator() {
  const element = document.createElement('div');
  element.className = 'tiptap-image-upload-indicator';
  element.style.display = 'none';

  const spinner = document.createElement('span');
  spinner.className = 'tiptap-image-upload-spinner';
  spinner.setAttribute('aria-hidden', 'true');
  element.appendChild(spinner);

  return {
    element,
    setVisible: (visible: boolean) => {
      element.style.display = visible ? 'flex' : 'none';
    },
    destroy: () => {
      element.remove();
    },
  };
}

function applyImageElementAttrs(
  el: HTMLImageElement,
  attrs: Record<string, unknown>,
  onUploadingChange?: (uploading: boolean) => void,
) {
  const { width, height, uploadId, src, uploading, href, ...rest } = attrs;
  const uploadingState = uploading === true;

  if (!uploadingState) {
    el.removeAttribute('data-uploading');
  }
  if (!uploadId) {
    el.removeAttribute('data-upload-id');
  }

  Object.entries(rest).forEach(([key, value]) => {
    if (value == null) return;
    if (key === 'width' || key === 'height' || key === 'textAlign' || key === 'href')
      return;
    if (key === 'data-uploading' || key === 'data-upload-id') return;
    el.setAttribute(key, String(value));
  });

  if (typeof src === 'string') {
    el.src = src;
  }
  if (width != null && height != null) {
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
  } else {
    el.style.removeProperty('width');
    el.style.removeProperty('height');
  }
  if (uploadingState) {
    el.setAttribute('data-uploading', 'true');
  }
  if (uploadId) {
    el.setAttribute('data-upload-id', String(uploadId));
  }

  onUploadingChange?.(uploadingState);
}

function applyImageContainerAlign(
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

  if (attrs['href']) {
    container.dataset['linked'] = 'true';
  } else {
    delete container.dataset['linked'];
  }

  if (attrs['uploading'] === true) {
    container.dataset['uploading'] = 'true';
  } else {
    delete container.dataset['uploading'];
  }
}

/** 支持上传中占位态、超链接的图片节点 */
export const TiptapImage = Image.extend({
  selectable: true,

  addAttributes() {
    return {
      ...this.parent?.(),
      href: {
        default: null,
        parseHTML: (element) => {
          const anchor = element.closest('a');
          return readSafeHref(anchor?.getAttribute('href'));
        },
      },
      referrerpolicy: {
        default: 'no-referrer',
        parseHTML: (element) => element.getAttribute('referrerpolicy') || 'no-referrer',
        renderHTML: (attributes) => ({
          referrerpolicy: attributes['referrerpolicy'] || 'no-referrer',
        }),
      },
      uploading: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-uploading') === 'true',
        renderHTML: (attributes) => {
          if (!attributes['uploading']) return {};
          return { 'data-uploading': 'true' };
        },
      },
      uploadId: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-upload-id'),
        renderHTML: (attributes) => {
          if (!attributes['uploadId']) return {};
          return { 'data-upload-id': attributes['uploadId'] };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'a img[src]',
        priority: 100,
        getAttrs: (element) => {
          const img = element as HTMLImageElement;
          const anchor = img.closest('a');
          const textAlign = img.style.textAlign;
          return {
            href: readSafeHref(anchor?.getAttribute('href')),
            ...(textAlign ? { textAlign } : {}),
          };
        },
      },
      ...(this.parent?.() ?? []),
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const { href, ...imgAttributes } = HTMLAttributes;
    const textAlign = node.attrs['textAlign'] as string | undefined;
    const img: [string, Record<string, unknown>] = [
      'img',
      mergeAttributes(this.options.HTMLAttributes, imgAttributes),
    ];
    const safeHref = readSafeHref(typeof href === 'string' ? href : null);
    if (!safeHref) return img;

    const linkClass = ['tiptap-image-link'];
    if (textAlign === 'center') linkClass.push('tiptap-image-link--center');
    if (textAlign === 'right') linkClass.push('tiptap-image-link--right');

    return [
      'a',
      {
        href: safeHref,
        rel: 'noopener noreferrer',
        target: '_blank',
        class: linkClass.join(' '),
      },
      img,
    ];
  },

  addNodeView() {
    if (
      !this.options.resize ||
      !this.options.resize.enabled ||
      typeof document === 'undefined'
    ) {
      return null;
    }

    const { directions, minWidth, minHeight } = this.options.resize;

    return ({ node, getPos, HTMLAttributes, editor }) => {
      const el = document.createElement('img');
      const uploadIndicator = createImageUploadIndicator();
      const attrs = mergeAttributes(
        HTMLAttributes,
        node.attrs as Record<string, unknown>,
      );
      applyImageElementAttrs(el, attrs, uploadIndicator.setVisible);

      const nodeView = new ResizableNodeView({
        element: el,
        editor,
        node,
        getPos,
        onResize: (width: number, height: number) => {
          el.style.width = `${width}px`;
          el.style.height = `${height}px`;
        },
        onCommit: (width: number, height: number) => {
          const pos = getPos();
          if (pos === undefined) return;
          editor
            .chain()
            .setNodeSelection(pos)
            .updateAttributes(this.name, { width, height })
            .run();
        },
        onUpdate: (updatedNode) => {
          if (updatedNode.type !== node.type) return false;

          const nextAttrs = mergeAttributes(
            this.options.HTMLAttributes,
            updatedNode.attrs as Record<string, unknown>,
          );
          applyImageElementAttrs(el, nextAttrs, uploadIndicator.setVisible);
          applyImageContainerAlign(nodeView.dom, nextAttrs);
          return true;
        },
        options: {
          directions,
          min: {
            width: minWidth,
            height: minHeight,
          },
          preserveAspectRatio: true,
        },
      });

      applyImageContainerAlign(nodeView.dom, attrs);
      nodeView.dom.appendChild(uploadIndicator.element);

      const selectImage = () => {
        const pos = getPos();
        if (pos === undefined) return;
        editor.chain().focus().setNodeSelection(pos).run();
      };
      nodeView.dom.addEventListener('click', selectImage);

      if (el.complete) {
        el.style.visibility = '';
      } else {
        el.style.visibility = 'hidden';
        const reveal = () => {
          el.style.visibility = '';
        };
        el.onload = reveal;
        el.onerror = reveal;
      }

      const originalDestroy = nodeView.destroy?.bind(nodeView);
      nodeView.destroy = () => {
        nodeView.dom.removeEventListener('click', selectImage);
        uploadIndicator.destroy();
        originalDestroy?.();
      };

      return nodeView;
    };
  },
});
