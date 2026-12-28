import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** 英语 */
export const en = I18n.satisfies(zh).define({
  title: 'Crop image',
  failed: 'Crop failed',
  invalidType: 'Unsupported image format',
  maxFileSize: 'Image must be no larger than {{size}}',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  remove: 'Remove',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
