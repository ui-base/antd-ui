import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** mn-mn */
export default I18n.satisfies(zh).define({
  title: 'Зураг тайрах',
  failed: 'Тайралт амжилтгүй',
  invalidType: 'Дэмжигдээгүй зургийн формат',
  maxFileSize: 'Зургийн хэмжээ {{size}}-аас хэтрэхгүй байх ёстой',
  zoomIn: 'Томсгох',
  zoomOut: 'Жижигрүүлэх',
  remove: 'Устгах',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
