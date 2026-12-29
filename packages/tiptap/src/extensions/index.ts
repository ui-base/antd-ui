import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import type { Extensions } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { TiptapEditorFeatures } from '../types';
import { TiptapHighlight } from './highlight-extension';
import { TiptapImage } from './image-extension';
import { TiptapIndent } from './indent-extension';
import { TiptapLink } from './link-extension';
import { TiptapYoutube } from './youtube-extension';

/** 按能力开关组装编辑器扩展。 */
export function createTiptapEditorExtensions(options: {
  placeholder: string;
  features: TiptapEditorFeatures;
  extraExtensions?: Extensions;
}): Extensions {
  const { features } = options;
  const extensions: Extensions = [
    StarterKit.configure({
      link: false,
      heading: features.heading ? undefined : false,
      bold: features.bold ? undefined : false,
      italic: features.italic ? undefined : false,
      strike: features.strike ? undefined : false,
      underline: features.underline ? undefined : false,
      code: features.inlineCode ? undefined : false,
      codeBlock: features.codeBlock ? undefined : false,
      blockquote: features.blockquote ? undefined : false,
      bulletList: features.bulletList ? undefined : false,
      orderedList: features.orderedList ? undefined : false,
      horizontalRule: features.horizontalRule ? undefined : false,
      undoRedo: features.history ? undefined : false,
    }),
  ];

  if (features.link) {
    extensions.push(
      TiptapLink.configure({
        openOnClick: false,
        autolink: false,
        defaultProtocol: 'https',
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
    );
  }

  if (
    features.textColor ||
    features.fontFamily ||
    features.fontSize ||
    features.lineHeight
  ) {
    extensions.push(
      TextStyleKit.configure({
        backgroundColor: false,
        color: features.textColor ? undefined : false,
        fontFamily: features.fontFamily ? undefined : false,
        fontSize: features.fontSize ? undefined : false,
        lineHeight: features.lineHeight ? undefined : false,
      }),
    );
  }

  if (features.align || features.image || features.youtube) {
    const types = ['heading', 'paragraph'];
    if (features.image) types.push('image');
    if (features.youtube) types.push('youtube');
    extensions.push(
      TextAlign.configure({
        types,
      }),
    );
  }

  if (features.indent) {
    extensions.push(TiptapIndent);
  }

  if (features.highlight) {
    extensions.push(
      TiptapHighlight.configure({
        multicolor: true,
      }),
    );
  }

  if (features.taskList) {
    extensions.push(TaskList, TaskItem.configure({ nested: true }));
  }

  if (features.superscript) {
    extensions.push(Superscript);
  }
  if (features.subscript) {
    extensions.push(Subscript);
  }

  if (features.table) {
    extensions.push(
      TableKit.configure({
        table: {
          resizable: true,
          HTMLAttributes: {
            class: 'tiptap-table',
          },
        },
      }),
    );
  }

  if (features.image) {
    extensions.push(
      TiptapImage.configure({
        allowBase64: true,
        HTMLAttributes: {
          class: 'tiptap-image',
        },
        resize: {
          enabled: true,
          minWidth: 40,
          minHeight: 40,
          alwaysPreserveAspectRatio: true,
        },
      }),
    );
  }

  if (features.youtube) {
    extensions.push(
      TiptapYoutube.configure({
        width: 640,
        height: 360,
        nocookie: true,
        HTMLAttributes: {
          class: 'tiptap-youtube-iframe',
        },
      }),
    );
  }

  extensions.push(
    Placeholder.configure({
      placeholder: options.placeholder,
      emptyEditorClass: 'is-editor-empty',
    }),
  );

  if (options.extraExtensions?.length) {
    extensions.push(...options.extraExtensions);
  }

  return extensions;
}
