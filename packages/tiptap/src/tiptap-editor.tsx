import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import {
  InlineStyle,
  useIsMobile,
  useLanguage,
  useTranslate,
} from '@antd-ui/config-provider';
import { useNotice } from '@antd-ui/use-notice';
import { isAllowedUri } from '@tiptap/extension-link';
import { isValidYoutubeUrl } from '@tiptap/extension-youtube';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import { Button, Form, Input, theme } from 'antd';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, FC } from 'react';
import { PRESET_HIGHLIGHTS, PRESET_TEXT_COLORS } from './constants';
import { createTiptapEditorExtensions } from './extensions/index';
import { resolveFeatures, resolveMobileToolbar, resolveToolbarItems } from './features';
import { normalizeEditorHtml, RICH_TEXT_EDITOR_PARSE_OPTIONS } from './html/html';
import { i18n } from './i18n/index';
import { readFileAsDataUrl } from './image/default-upload';
import {
  createTiptapImageEditorProps,
  editorHasPendingImageUpload,
  reuploadExternalImagesInDocument,
  uploadTiptapImage,
  type TiptapImageUploadHandlers,
} from './image/image-upload';
import {
  createEnFontFamilyOptions,
  createFontSizeOptions,
  createHeadingOptions,
  createLineHeightOptions,
  createZhFontFamilyOptions,
  toCssSize,
} from './options';
import {
  createTiptapTokenStyle,
  ensureTiptapStyles,
  STYLE_ID,
  tiptapCss,
} from './styles';
import { TiptapToolbar } from './toolbar/toolbar';
import type { OwnProps, TiptapToolbarPosition } from './types';
import { mergeClassName, mergeStyle } from './utils';

function resolveToolbarPosition(
  position: TiptapToolbarPosition | undefined,
): 'top' | 'bottom' {
  if (position === 'top' || position === 'bottom') return position;
  return 'top';
}

function normalizeImageUrl(raw: string): string | null {
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = raw.startsWith('//') ? new URL(`https:${raw}`) : new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * 基于 Tiptap 与 Ant Design 的富文本编辑器。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。
 * PC 使用顶部完整工具栏；H5 使用顶部主栏，工具栏留在编辑器内。
 * 支持 SSR：服务端只输出占位容器，编辑器在客户端挂载。
 */
export const TiptapEditor: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const language = useLanguage();
  const translate = useTranslate(i18n);
  const notice = useNotice();
  const { token } = theme.useToken();
  const { status } = Form.Item.useStatus();
  const toolbarKey =
    props.toolbar === false ? false : JSON.stringify(props.toolbar ?? null);
  const mobileToolbarKey = JSON.stringify(props.mobileToolbar ?? null);
  const features = useMemo(
    () => resolveFeatures(props.toolbar),
    // 按内容比较，避免调用方每次渲染传入新数组导致编辑器重建。
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toolbarKey],
  );
  const toolbarPosition = resolveToolbarPosition(props.toolbarPosition);
  const disabled = (props.disabled ?? false) || (props.readOnly ?? false);
  const placeholder = props.placeholder ?? translate('placeholder');
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? '');
  const value = props.value !== undefined ? props.value : innerValue;
  const [fullscreen, setFullscreen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [imageUrlOpen, setImageUrlOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const editorInstanceKeyRef = useRef(0);
  const editorInstanceRef = useRef<Editor | null>(null);
  const valueRef = useRef(value);
  /** 编辑器已经提交过的 HTML。父组件晚到或乱序写回这些旧值时，不能盖掉本地更新后的内容。 */
  const emittedHtmlRef = useRef(new Set<string>());
  const onChangeRef = useRef(props.onChange);
  const onFocusRef = useRef(props.onFocus);
  const onBlurRef = useRef(props.onBlur);
  const onReadyRef = useRef(props.onReady);
  const readyEditorRef = useRef<Editor | null>(null);
  const controlledRef = useRef(props.value !== undefined);
  const emitHtmlRef = useRef<() => void>(() => {});
  const [changeCounter, setChangeCounter] = useState(0);

  const t = translate as unknown as (key: string) => string;
  const headingOptions = props.headingOptions ?? createHeadingOptions(t);
  const fontFamilyOptions =
    props.fontFamilyOptions ??
    (language.startsWith('zh')
      ? createZhFontFamilyOptions(t)
      : createEnFontFamilyOptions(t));
  const fontSizeOptions = props.fontSizeOptions ?? createFontSizeOptions(t);
  const lineHeightOptions = props.lineHeightOptions ?? createLineHeightOptions(t);
  const textColors = props.textColors ?? PRESET_TEXT_COLORS;
  const highlightColors = props.highlightColors ?? PRESET_HIGHLIGHTS;

  const pcItems = useMemo(
    () => resolveToolbarItems(props.toolbar),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toolbarKey],
  );
  const mobileToolbar = useMemo(
    () => resolveMobileToolbar(props.toolbar, props.mobileToolbar),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toolbarKey, mobileToolbarKey],
  );

  const extensions = useMemo(
    () =>
      createTiptapEditorExtensions({
        placeholder,
        features,
        extraExtensions: props.extraExtensions,
      }),
    [placeholder, features, props.extraExtensions],
  );

  const imageHandlersRef = useRef<TiptapImageUploadHandlers>({
    uploadImage: async (file) => readFileAsDataUrl(file),
    onUploadError: () => {},
  });

  imageHandlersRef.current = {
    uploadImage: props.uploadImage ?? ((file) => readFileAsDataUrl(file)),
    uploadImageFromUrl: props.uploadImageFromUrl,
    isUploadedImageUrl: props.isUploadedImageUrl,
    onUploadError: (text) => {
      notice.toast({ content: text, type: 'error' });
    },
    errorMessages: {
      uploadFailed: translate('uploadFailed'),
      invalidFileType: translate('invalidFileType'),
    },
  };

  const editorProps = useMemo(
    () => ({
      attributes: {
        class: 'tiptap',
      },
      ...createTiptapImageEditorProps(() => imageHandlersRef.current),
    }),
    [],
  );

  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions,
      content: normalizeEditorHtml(value ?? ''),
      parseOptions: RICH_TEXT_EDITOR_PARSE_OPTIONS,
      editable: !disabled,
      editorProps,
      onUpdate: () => {
        setChangeCounter((prev) => Math.abs(prev - 1));
      },
      onFocus: () => {
        onFocusRef.current?.();
      },
      onBlur: () => {
        onBlurRef.current?.();
      },
    },
    [extensions],
  );

  useEffect(() => {
    ensureTiptapStyles();
  }, []);

  useEffect(() => {
    editorRef.current = editor;
    valueRef.current = value;
    onChangeRef.current = props.onChange;
    onFocusRef.current = props.onFocus;
    onBlurRef.current = props.onBlur;
    onReadyRef.current = props.onReady;
    controlledRef.current = props.value !== undefined;
  });

  useEffect(() => {
    emittedHtmlRef.current.clear();
  }, [editor]);

  useEffect(() => {
    if (!editor || readyEditorRef.current === editor) return;
    readyEditorRef.current = editor;
    onReadyRef.current?.(editor);
  }, [editor]);

  const emitHtml = () => {
    const currentEditor = editorRef.current;
    if (!currentEditor || currentEditor.isDestroyed) return;
    if (editorHasPendingImageUpload(currentEditor.view)) return;
    const html = normalizeEditorHtml(currentEditor.getHTML());
    if (html === normalizeEditorHtml(valueRef.current)) return;
    emittedHtmlRef.current.add(html);
    if (!controlledRef.current) {
      setInnerValue(html);
    }
    onChangeRef.current?.(html);
  };
  emitHtmlRef.current = emitHtml;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      emitHtmlRef.current();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [changeCounter, props.value]);

  useEffect(() => {
    return () => {
      emitHtmlRef.current();
    };
  }, []);

  useImperativeHandle(props.ref, () => ({ editor }), [editor]);

  useEffect(() => {
    editorRef.current?.setEditable(!disabled);
  }, [disabled]);

  useEffect(() => {
    if (!fullscreen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreen]);

  useEffect(() => {
    if (!editorRef.current) return;
    const normalizedValue = normalizeEditorHtml(value ?? '');
    const editorHtml = normalizeEditorHtml(editorRef.current.getHTML());
    if (editorHtml === normalizedValue) return;
    // 受控 value 晚到或乱序到达时，可能仍是编辑器已经提交过的内容；本地若已撤销或继续输入，不能用这份旧值盖回去。
    if (emittedHtmlRef.current.has(normalizedValue)) return;
    editorRef.current.commands.setContent(normalizedValue, {
      emitUpdate: false,
      parseOptions: RICH_TEXT_EDITOR_PARSE_OPTIONS,
    });
    emittedHtmlRef.current.clear();
    emittedHtmlRef.current.add(normalizedValue);
  }, [value]);

  const openLinkModal = useCallback(() => {
    const currentEditor = editorRef.current;
    if (!currentEditor) return;
    if (currentEditor.isActive('image')) {
      const href = currentEditor.getAttributes('image')['href'] as string | undefined;
      setLinkUrl(href ?? 'https://');
    } else {
      const prev = currentEditor.getAttributes('link')['href'] as string | undefined;
      setLinkUrl(prev ?? 'https://');
    }
    setLinkOpen(true);
  }, []);

  const applyLink = useCallback(() => {
    const currentEditor = editorRef.current;
    if (!currentEditor) return;
    const url = linkUrl.trim();
    if (currentEditor.isActive('image')) {
      if (url && !isAllowedUri(url)) {
        notice.toast({ content: translate('linkUrlInvalid'), type: 'error' });
        return;
      }
      currentEditor
        .chain()
        .focus()
        .updateAttributes('image', { href: url || null })
        .run();
    } else if (!url) {
      currentEditor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const ok = currentEditor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: url })
        .run();
      if (!ok) {
        notice.toast({ content: translate('linkUrlInvalid'), type: 'error' });
        return;
      }
    }
    setLinkOpen(false);
  }, [linkUrl, notice, translate]);

  const removeLink = useCallback(() => {
    const currentEditor = editorRef.current;
    if (!currentEditor) return;
    if (currentEditor.isActive('image')) {
      currentEditor.chain().focus().updateAttributes('image', { href: null }).run();
    } else {
      currentEditor.chain().focus().extendMarkRange('link').unsetLink().run();
    }
    setLinkOpen(false);
  }, []);

  const applyImageUrl = useCallback(async () => {
    const currentEditor = editorRef.current;
    if (!currentEditor) return;
    const raw = imageUrl.trim();
    if (!raw) {
      notice.toast({ content: translate('imageUrlRequired'), type: 'warning' });
      return;
    }
    const normalized = normalizeImageUrl(raw);
    if (!normalized) {
      notice.toast({
        content: /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)
          ? translate('imageUrlHttpsOnly')
          : translate('imageUrlInvalid'),
        type: 'error',
      });
      return;
    }
    const ok = currentEditor.chain().focus().setImage({ src: normalized }).run();
    if (!ok) {
      notice.toast({ content: translate('imageInsertFailed'), type: 'error' });
      return;
    }
    setImageUrlOpen(false);
    setImageUrl('');
    if (props.uploadImage || props.uploadImageFromUrl) {
      void reuploadExternalImagesInDocument(currentEditor.view, imageHandlersRef.current);
    }
  }, [imageUrl, notice, props.uploadImage, props.uploadImageFromUrl, translate]);

  const applyYoutube = useCallback(() => {
    const currentEditor = editorRef.current;
    if (!currentEditor) return;
    const raw = youtubeUrl.trim();
    if (!raw) {
      notice.toast({ content: translate('youtubeUrlRequired'), type: 'warning' });
      return;
    }
    if (!isValidYoutubeUrl(raw)) {
      notice.toast({ content: translate('youtubeUrlInvalid'), type: 'error' });
      return;
    }
    const ok = currentEditor.chain().focus().setYoutubeVideo({ src: raw }).run();
    if (!ok) {
      notice.toast({ content: translate('youtubeInsertFailed'), type: 'error' });
      return;
    }
    setYoutubeOpen(false);
    setYoutubeUrl('');
  }, [notice, translate, youtubeUrl]);

  const onImageFile = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      const currentEditor = editorRef.current;
      if (!file || !currentEditor) return;
      if (!file.type.startsWith('image/')) {
        notice.toast({ content: translate('invalidFileType'), type: 'error' });
        return;
      }
      currentEditor.chain().focus().run();
      await uploadTiptapImage(currentEditor.view, file, imageHandlersRef.current);
    },
    [notice, translate],
  );

  const tokenStyle = useMemo(() => createTiptapTokenStyle(token), [token]);
  const minHeight = toCssSize(props.minHeight, isMobile ? '160px' : '200px');
  const maxHeight = toCssSize(props.maxHeight, '500px');
  const showToolbar = props.toolbar !== false;
  const toolbarItems = isMobile ? mobileToolbar.primary : pcItems;
  if (editorInstanceRef.current !== editor) {
    editorInstanceRef.current = editor;
    editorInstanceKeyRef.current += 1;
  }

  const toolbarNode =
    editor && !editor.isDestroyed && showToolbar ? (
      <TiptapToolbar
        key={editorInstanceKeyRef.current}
        editor={editor}
        items={toolbarItems}
        moreItems={mobileToolbar.more}
        fullscreen={fullscreen}
        mobile={isMobile}
        disabled={disabled}
        headingOptions={headingOptions}
        fontFamilyOptions={fontFamilyOptions}
        fontSizeOptions={fontSizeOptions}
        lineHeightOptions={lineHeightOptions}
        textColors={textColors}
        highlightColors={highlightColors}
        className={props.classNames?.toolbar}
        style={props.styles?.toolbar}
        position={toolbarPosition}
        onInsertImage={() => fileRef.current?.click()}
        onInsertImageByUrl={() => {
          setImageUrl('');
          setImageUrlOpen(true);
        }}
        onEditLink={openLinkModal}
        onInsertYoutube={() => {
          setYoutubeUrl('');
          setYoutubeOpen(true);
        }}
        onToggleFullscreen={() => setFullscreen((current) => !current)}
      />
    ) : null;

  return (
    <div
      className={mergeClassName(
        'antd-ui-tiptap',
        isMobile ? 'antd-ui-tiptap-mobile' : undefined,
        status === 'error' ? 'antd-ui-tiptap-error' : undefined,
        disabled ? 'antd-ui-tiptap-disabled' : undefined,
        fullscreen ? 'antd-ui-tiptap-fullscreen' : undefined,
        props.className,
        props.classNames?.root,
      )}
      style={mergeStyle(tokenStyle, props.style, props.styles?.root, {
        '--antd-ui-tiptap-min-height': minHeight,
      } as CSSProperties)}
    >
      <InlineStyle id={STYLE_ID} css={tiptapCss} />
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        style={{ display: 'none' }}
        onChange={onImageFile}
      />
      {toolbarPosition === 'top' ? toolbarNode : null}
      <div
        className={mergeClassName('antd-ui-tiptap-content', props.classNames?.content)}
        style={mergeStyle(fullscreen ? undefined : { maxHeight }, props.styles?.content)}
      >
        {editor && !editor.isDestroyed ? (
          <EditorContent
            editor={editor}
            className={props.classNames?.editor}
            style={props.styles?.editor}
          />
        ) : (
          <div className="tiptap" style={{ minHeight }} data-placeholder={placeholder} />
        )}
      </div>
      {toolbarPosition === 'bottom' ? toolbarNode : null}
      <AdaptiveModal
        open={linkOpen}
        title={
          editor?.isActive('image') ? translate('imageLinkTitle') : translate('linkTitle')
        }
        onCancel={() => setLinkOpen(false)}
        onOk={applyLink}
        footer={
          isMobile ? (
            <div className="antd-ui-tiptap-link-footer">
              <Button danger block onClick={removeLink}>
                {translate('removeLink')}
              </Button>
              <Button type="primary" block onClick={applyLink}>
                {translate('confirm')}
              </Button>
            </div>
          ) : (
            <>
              <Button danger onClick={removeLink}>
                {translate('removeLink')}
              </Button>
              <Button onClick={() => setLinkOpen(false)}>{translate('cancel')}</Button>
              <Button type="primary" onClick={applyLink}>
                {translate('confirm')}
              </Button>
            </>
          )
        }
      >
        <Input
          placeholder={translate('linkPlaceholder')}
          value={linkUrl}
          onChange={(event) => setLinkUrl(event.target.value)}
          onPressEnter={applyLink}
        />
      </AdaptiveModal>
      <AdaptiveModal
        open={imageUrlOpen}
        title={translate('imageInsertUrlTitle')}
        okText={translate('insert')}
        onCancel={() => setImageUrlOpen(false)}
        onOk={applyImageUrl}
      >
        <Input
          placeholder={translate('imageInsertUrlPlaceholder')}
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          onPressEnter={() => {
            void applyImageUrl();
          }}
        />
        <p style={{ margin: '8px 0 0', fontSize: 12, opacity: 0.65 }}>
          {translate('imageInsertUrlHint')}
        </p>
      </AdaptiveModal>
      <AdaptiveModal
        open={youtubeOpen}
        title={translate('youtubeTitle')}
        okText={translate('insert')}
        onCancel={() => setYoutubeOpen(false)}
        onOk={applyYoutube}
      >
        <Input
          placeholder={translate('youtubePlaceholder')}
          value={youtubeUrl}
          onChange={(event) => setYoutubeUrl(event.target.value)}
          onPressEnter={applyYoutube}
        />
        <p style={{ margin: '8px 0 0', fontSize: 12, opacity: 0.65 }}>
          {translate('youtubePasteHint')}
        </p>
      </AdaptiveModal>
    </div>
  );
};
