import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** mk-mk */
export default I18n.satisfies(zh).define({
  title: 'Исечи слика',
  failed: 'Сечењето не успеа',
  invalidType: 'Неподдржан формат на слика',
  maxFileSize: 'Големината на сликата не смее да надмине {{size}}',
  zoomIn: 'Зголеми',
  zoomOut: 'Намали',
  remove: 'Отстрани',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
