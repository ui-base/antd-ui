import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** uk-ua */
export default I18n.satisfies(zh).define({
  title: 'Обрізати зображення',
  failed: 'Не вдалося обрізати',
  invalidType: 'Непідтримуваний формат зображення',
  maxFileSize: 'Розмір зображення не може перевищувати {{size}}',
  zoomIn: 'Збільшити',
  zoomOut: 'Зменшити',
  remove: 'Видалити',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
