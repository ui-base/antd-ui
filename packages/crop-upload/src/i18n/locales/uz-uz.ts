import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** uz-uz */
export default I18n.satisfies(zh).define({
  title: 'Rasmni kesish',
  failed: 'Kesib bo‘lmadi',
  invalidType: 'Rasm formati qo‘llab-quvvatlanmaydi',
  maxFileSize: 'Rasm hajmi {{size}} dan oshmasligi kerak',
  zoomIn: 'Kattalashtirish',
  zoomOut: 'Kichiklashtirish',
  remove: 'O‘chirish',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
