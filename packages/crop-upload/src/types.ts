import type { CSSProperties, ReactNode } from 'react';

/** 裁剪区域形状。 */
export type CropShape = 'rect' | 'round';

/** 允许选择的图片格式。`jpg` 与 `jpeg` 视为同一种。 */
export type CropUploadFormat = 'jpg' | 'jpeg' | 'png' | 'gif' | 'webp' | 'bmp' | 'svg';

/** 裁剪弹层可覆盖的语义化节点。 */
export type CropUploadSemanticName = 'dialog' | 'cropper' | 'zoom';

/** 内置常见展示。传入 `children` 时走自定义 slot 布局。 */
export type CropUploadPreset = 'card' | 'circle' | 'dragger' | 'button';

/** 上传触发器展示形态。 */
export type CropUploadTriggerVariant = 'button' | 'card' | 'circle' | 'dragger';

/**
 * 字段值。最多 1 张时是图片地址，多于 1 张时是地址列表。
 */
export type CropUploadValue = string | string[];

/** `CropUpload` 自身 props。内部包含 `Upload`、裁剪与预览。 */
export type OwnProps = {
  /** 当前图片地址。多张时为地址列表。 */
  value?: CropUploadValue;
  /** 图片地址变化。单张删除时为 `undefined`，多张删空时为 `[]`。 */
  onChange?: (value: CropUploadValue | undefined) => void;
  /**
   * 上传裁剪后的文件，返回可预览的图片地址。
   * 未传时使用本地 object URL，便于预览；生产环境应传入实际上传函数。
   */
  upload?: (file: File) => string | Promise<string>;
  /**
   * 裁剪宽高比。
   * 默认值：`1`
   */
  aspect?: number;
  /**
   * JPEG 质量，范围 `0`–`1`。
   * 默认值：`0.9`
   */
  quality?: number;
  /**
   * 裁剪形状。
   * 默认值：`'rect'`
   */
  cropShape?: CropShape;
  /**
   * 是否显示缩放条。开启后 PC 端也可用滚轮缩放。
   * 默认值：`true`
   */
  zoomSlider?: boolean;
  /**
   * 最小缩放。
   * 默认值：`1`
   */
  minZoom?: number;
  /**
   * 最大缩放。
   * 默认值：`3`
   */
  maxZoom?: number;
  /** 最长边超过该像素时等比缩小。 */
  maxSize?: number;
  /**
   * 裁剪后图片最大体积，单位字节。超出时保留裁剪弹窗，且不上传。
   */
  maxFileSize?: number;
  /** 打开裁剪前拦截。返回 `false` 则忽略该文件。 */
  beforeCrop?: (file: File) => boolean | Promise<boolean>;
  /**
   * 裁剪完成。返回 `false` 时保持弹窗打开，且不上传。
   */
  onCropped?: (file: File) => void | boolean | Promise<void | boolean>;
  /** 裁剪或上传失败。 */
  onError?: (error: Error) => void;
  /**
   * 允许选择的图片格式。
   * 默认值：`['jpg', 'jpeg', 'png', 'gif', 'webp']`
   */
  formats?: CropUploadFormat[];
  /**
   * 可选文件类型。传入后覆盖 `formats`。
   * 默认值：由 `formats` 生成
   */
  accept?: string;
  /** 是否禁用。 */
  disabled?: boolean;
  /**
   * 是否允许预览已上传图片。点击预览走 antd `Image` 预览。
   * 默认值：`true`
   */
  showPreview?: boolean;
  /**
   * 是否允许删除已上传图片。
   * 默认值：`true`
   */
  showRemove?: boolean;
  /**
   * 预览图宽度，单位 px。只传宽或高时，另一边取相同值。
   * 未传时默认 `102`。
   */
  previewWidth?: number;
  /**
   * 预览图高度，单位 px。只传宽或高时，另一边取相同值。
   * 未传时默认 `102`。
   */
  previewHeight?: number;
  /** 透传给上传触发器。 */
  id?: string;
  /**
   * 最少保留张数。当前张数小于等于该值时不能删除。
   * 默认值：`0`
   */
  minCount?: number;
  /**
   * 最多上传张数。大于 `1` 时值为 `string[]`。
   * 可一张一张追加，也可一次多选后逐张裁剪。
   * 默认值：`1`
   */
  maxCount?: number;
  /**
   * 是否允许一次选择多张。关闭后每次只选一张，仍可多次追加直到 `maxCount`。
   * 默认值：`maxCount > 1`
   */
  multiple?: boolean;
  /**
   * 内置展示。未传时：`cropShape` 为 `round` 用 `circle`，否则用 `card`。
   * 传入 `children` 时忽略该值，改由用户组合 slot 组件。
   */
  preset?: CropUploadPreset;
  /** 自定义布局。放入 `CropUpload.Trigger` / `Preview` / `Remove`。 */
  children?: ReactNode;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<CropUploadSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<CropUploadSemanticName, CSSProperties>>;
  /** 裁剪弹层标题。未传时使用内置文案。 */
  title?: ReactNode;
  /** 确定按钮文字。未传时跟随 antd locale。 */
  okText?: ReactNode;
  /** 取消按钮文字。未传时跟随 antd locale。 */
  cancelText?: ReactNode;
};

/** 上传触发器 props。内部包装 `Upload` 并打开裁剪弹窗。 */
export type CropUploadTriggerProps = {
  /** 触发节点。未传时使用对应 variant 的内置入口。 */
  children?: ReactNode;
  /**
   * 展示形态。
   * 默认值：`'button'`
   */
  variant?: CropUploadTriggerVariant;
  className?: string;
  style?: CSSProperties;
};

/** 当前图片预览 props。 */
export type CropUploadPreviewProps = {
  /**
   * 预览边长，单位 px。传入后宽高都用该值，除非再单独指定 `width` / `height`。
   * 默认值：字段的 `previewWidth` / `previewHeight`，否则 `102`
   */
  size?: number;
  /** 预览宽度，单位 px。未传时跟随 `size` 或字段尺寸。 */
  width?: number;
  /** 预览高度，单位 px。未传时跟随 `size` 或字段尺寸。 */
  height?: number;
  /** 预览形状。未传时跟随字段的 `cropShape`。 */
  shape?: CropShape;
  /**
   * 预览第几张。不传时：无图显示占位，单张显示该图，多张渲染全部预览。
   */
  index?: number;
  className?: string;
  style?: CSSProperties;
};

/** 删除当前图片 props。 */
export type CropUploadRemoveProps = {
  /** 按钮内容。未传时显示「删除」。 */
  children?: ReactNode;
  /**
   * 删除第几张。不传时：单张删除该图；多张时删除全部。
   */
  index?: number;
  className?: string;
  style?: CSSProperties;
};
