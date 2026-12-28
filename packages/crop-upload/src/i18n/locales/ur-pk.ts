import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ur-pk */
export default I18n.satisfies(zh).define({
  title: 'تصویر کاٹیں',
  failed: 'کاٹنا ناکام رہا',
  invalidType: 'تصویر کی یہ قسم معاون نہیں',
  maxFileSize: 'تصویر کا حجم {{size}} سے زیادہ نہیں ہونا چاہیے',
  zoomIn: 'زوم اِن',
  zoomOut: 'زوم آؤٹ',
  remove: 'ہٹائیں',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
