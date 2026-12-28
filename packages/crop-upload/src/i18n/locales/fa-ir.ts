import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** fa-ir */
export default I18n.satisfies(zh).define({
  title: 'برش تصویر',
  failed: 'برش ناموفق بود',
  invalidType: 'قالب تصویر پشتیبانی نمی‌شود',
  maxFileSize: 'حجم تصویر نباید بیشتر از {{size}} باشد',
  zoomIn: 'بزرگ‌نمایی',
  zoomOut: 'کوچک‌نمایی',
  remove: 'حذف',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
