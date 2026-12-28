import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sr-rs */
export default I18n.satisfies(zh).define({
  title: 'Исеци слику',
  failed: 'Исецање није успело',
  invalidType: 'Формат слике није подржан',
  maxFileSize: 'Величина слике не сме бити већа од {{size}}',
  zoomIn: 'Увећај',
  zoomOut: 'Умањи',
  remove: 'Уклони',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
