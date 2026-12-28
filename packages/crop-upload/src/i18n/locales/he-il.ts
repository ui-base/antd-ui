import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** he-il */
export default I18n.satisfies(zh).define({
  title: 'חיתוך תמונה',
  failed: 'החיתוך נכשל',
  invalidType: 'פורמט תמונה לא נתמך',
  maxFileSize: 'גודל התמונה לא יכול לעלות על {{size}}',
  zoomIn: 'הגדלה',
  zoomOut: 'הקטנה',
  remove: 'הסר',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
