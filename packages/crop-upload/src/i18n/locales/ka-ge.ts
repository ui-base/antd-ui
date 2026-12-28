import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ka-ge */
export default I18n.satisfies(zh).define({
  title: 'სურათის ჩამოჭრა',
  failed: 'ჩამოჭრა ვერ მოხერხდა',
  invalidType: 'სურათის ფორმატი მხარდაუჭერელია',
  maxFileSize: 'სურათის ზომა არ უნდა აღემატებოდეს {{size}}-ს',
  zoomIn: 'გადიდება',
  zoomOut: 'დაპატარავება',
  remove: 'წაშლა',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
