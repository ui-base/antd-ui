import type { Editor, Extensions } from '@tiptap/react';
import type { CSSProperties, ReactNode, Ref } from 'react';

/** 工具栏单项。`divider` 为分组线，`more` 仅 H5 主栏使用。 */
export type TiptapToolbarItem =
  | 'undo'
  | 'redo'
  | 'clearFormat'
  | 'bold'
  | 'italic'
  | 'strike'
  | 'underline'
  | 'inlineCode'
  | 'codeBlock'
  | 'blockquote'
  | 'superscript'
  | 'subscript'
  | 'textColor'
  | 'highlight'
  | 'heading'
  | 'fontFamily'
  | 'fontSize'
  | 'lineHeight'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'alignJustify'
  | 'bulletList'
  | 'orderedList'
  | 'taskList'
  | 'indentIncrease'
  | 'indentDecrease'
  | 'horizontalRule'
  | 'link'
  | 'image'
  | 'youtube'
  | 'table'
  | 'tableActions'
  | 'fullscreen'
  | 'divider'
  | 'more';

/** 由工具栏项目推导出的编辑能力。 */
export type TiptapEditorFeatures = {
  /** 撤销 / 重做。 */
  history: boolean;
  /** 清除格式。 */
  clearFormat: boolean;
  /** 标题。 */
  heading: boolean;
  /** 加粗。 */
  bold: boolean;
  /** 斜体。 */
  italic: boolean;
  /** 删除线。 */
  strike: boolean;
  /** 下划线。 */
  underline: boolean;
  /** 行内代码。 */
  inlineCode: boolean;
  /** 代码块。 */
  codeBlock: boolean;
  /** 引用。 */
  blockquote: boolean;
  /** 上标。 */
  superscript: boolean;
  /** 下标。 */
  subscript: boolean;
  /** 文字颜色。 */
  textColor: boolean;
  /** 背景高亮。 */
  highlight: boolean;
  /** 字体。 */
  fontFamily: boolean;
  /** 字号。 */
  fontSize: boolean;
  /** 行高。 */
  lineHeight: boolean;
  /** 对齐。 */
  align: boolean;
  /** 无序列表。 */
  bulletList: boolean;
  /** 有序列表。 */
  orderedList: boolean;
  /** 待办列表。 */
  taskList: boolean;
  /** 缩进。 */
  indent: boolean;
  /** 分割线。 */
  horizontalRule: boolean;
  /** 链接。 */
  link: boolean;
  /** 图片。 */
  image: boolean;
  /** YouTube 嵌入。 */
  youtube: boolean;
  /** 表格。 */
  table: boolean;
  /** 全屏。 */
  fullscreen: boolean;
};

/** 工具栏位置。`auto` 时在顶部。 */
export type TiptapToolbarPosition = 'auto' | 'top' | 'bottom';

/** `TiptapEditor` 语义化节点。 */
export type TiptapEditorSemanticName = 'root' | 'toolbar' | 'content' | 'editor' | 'more';

/** 图片上传处理。未传 `uploadImage` 时，本地文件会写成 data URL，便于预览。 */
export type TiptapImageUploadHandlers = {
  /** 上传本地图片，返回可访问地址。 */
  uploadImage: (file: File) => Promise<string>;
  /**
   * 通过 URL 导入图片。粘贴含 `img` 的内容，或插入图片链接时调用。
   * 传入后由调用方解析并保存，例如交给自己的服务器转存。
   * 未传时由浏览器抓取图片，再走 `uploadImage`。失败时可返回原 URL。
   */
  uploadImageFromUrl?: (url: string) => Promise<string>;
  /** 判断图片 URL 是否已是本站资源，无需重复上传。 */
  isUploadedImageUrl?: (src: string) => boolean;
};

/** 编辑器实例句柄。 */
export type TiptapEditorHandle = {
  /** Tiptap Editor 实例。SSR 或尚未挂载时为 `null`。 */
  editor: Editor | null;
};

/** 下拉选项。 */
export type TiptapSelectOption = {
  value: string;
  label: string;
};

/** `TiptapEditor` 自身 props。可放进 `Form.Item`。 */
export type OwnProps = {
  /** 当前 HTML。受控时传入。 */
  value?: string;
  /** 非受控初始 HTML。 */
  defaultValue?: string;
  /** 内容变化时触发，参数为 HTML。空文档会规范成空字符串。 */
  onChange?: (html: string) => void;
  /** 占位文案。未传时使用内置 i18n。 */
  placeholder?: string;
  /**
   * 禁用编辑。工具栏保留，按钮不可用。
   * 默认值：`false`
   */
  disabled?: boolean;
  /**
   * 只读。仍展示内容，工具栏保留但不可用。
   * 默认值：`false`
   */
  readOnly?: boolean;
  /**
   * 允许的工具栏项目，同时决定顺序、分隔线和可用能力。
   * `divider` 为分组线。`false` 时隐藏工具栏，能力仍按默认列表开启。
   * 未传时使用默认完整列表。
   */
  toolbar?: false | TiptapToolbarItem[];
  /**
   * H5 主栏快捷按钮。只保留 `toolbar` 里允许的项目。
   * 未传时从允许列表中挑选加粗、斜体、下划线、无序列表、链接、图片；其余进入「更多」。
   */
  mobileToolbar?: TiptapToolbarItem[];
  /**
   * 工具栏位置。
   * 默认值：`auto`
   */
  toolbarPosition?: TiptapToolbarPosition;
  /**
   * 编辑区最小高度。
   * 默认值：PC `200`，H5 `160`
   */
  minHeight?: number | string;
  /**
   * 编辑区最大高度。超出后内部滚动。全屏时忽略。
   * 默认值：`500`
   */
  maxHeight?: number | string;
  /** 上传本地图片。未传时写入 data URL。 */
  uploadImage?: (file: File) => Promise<string>;
  /**
   * 转存链接图片。粘贴内容里带 `img`，或通过链接插入图片时调用。
   * 传入后由你的服务器解析并保存，返回可访问地址。
   * 未传时由浏览器抓取图片，再交给 `uploadImage`。抓取失败时保留原链接。
   */
  uploadImageFromUrl?: (url: string) => Promise<string>;
  /** 判断图片是否已上传。 */
  isUploadedImageUrl?: (src: string) => boolean;
  /** 追加 Tiptap 扩展。 */
  extraExtensions?: Extensions;
  /** 覆盖标题选项。 */
  headingOptions?: TiptapSelectOption[];
  /** 覆盖字体选项。 */
  fontFamilyOptions?: TiptapSelectOption[];
  /** 覆盖字号选项。 */
  fontSizeOptions?: TiptapSelectOption[];
  /** 覆盖行高选项。 */
  lineHeightOptions?: TiptapSelectOption[];
  /** 覆盖文字颜色预设。 */
  textColors?: readonly string[];
  /** 覆盖高亮颜色预设。 */
  highlightColors?: readonly string[];
  /** 编辑器就绪。 */
  onReady?: (editor: Editor) => void;
  /** 获得焦点。 */
  onFocus?: () => void;
  /** 失去焦点。 */
  onBlur?: () => void;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<TiptapEditorSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<TiptapEditorSemanticName, CSSProperties>>;
  /** 实例句柄。 */
  ref?: Ref<TiptapEditorHandle>;
};

/** `TiptapReview` 自身 props。用于只读渲染编辑器产出的 HTML。 */
export type TiptapReviewProps = {
  /** HTML 内容。 */
  html: string;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
};

/** 工具栏内部回调。 */
export type TiptapToolbarActions = {
  onInsertImage: () => void;
  onInsertImageByUrl: () => void;
  onEditLink: () => void;
  onInsertYoutube: () => void;
  onToggleFullscreen: () => void;
};

/** 工具栏组件 props。 */
export type TiptapToolbarProps = TiptapToolbarActions & {
  editor: Editor;
  items: TiptapToolbarItem[];
  moreItems: TiptapToolbarItem[];
  fullscreen: boolean;
  mobile: boolean;
  disabled: boolean;
  headingOptions: TiptapSelectOption[];
  fontFamilyOptions: TiptapSelectOption[];
  fontSizeOptions: TiptapSelectOption[];
  lineHeightOptions: TiptapSelectOption[];
  textColors: readonly string[];
  highlightColors: readonly string[];
  className?: string;
  style?: CSSProperties;
  /** 工具栏位置，用于切换顶部分割线与底部分割线。 */
  position?: 'top' | 'bottom';
};

/** 对话框共用 props。 */
export type TiptapDialogProps = {
  open: boolean;
  title: ReactNode;
  onCancel: () => void;
  onOk: () => void | Promise<void>;
  okText?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
};
