import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ar-eg */
export default I18n.satisfies(zh).define({
  title: 'قص الصورة',
  failed: 'فشل القص',
  invalidType: 'تنسيق الصورة غير مدعوم',
  maxFileSize: 'لا يمكن أن يتجاوز حجم الصورة {{size}}',
  zoomIn: 'تكبير',
  zoomOut: 'تصغير',
  remove: 'حذف',
  upload: 'رفع',
  select: 'اختيار صورة',
  preview: 'معاينة',
  dragTitle: 'انقر أو اسحب الصورة إلى هنا',
  dragHint: 'يدعم صيغ الصور الشائعة، ويمكن القص بعد الاختيار',
});
