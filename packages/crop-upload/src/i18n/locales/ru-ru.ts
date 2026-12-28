import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ru-ru */
export default I18n.satisfies(zh).define({
  title: 'Обрезать изображение',
  failed: 'Не удалось обрезать',
  invalidType: 'Неподдерживаемый формат изображения',
  maxFileSize: 'Размер изображения не должен превышать {{size}}',
  zoomIn: 'Увеличить',
  zoomOut: 'Уменьшить',
  remove: 'Удалить',
  upload: 'Загрузить',
  select: 'Выбрать изображение',
  preview: 'Просмотр',
  dragTitle: 'Нажмите или перетащите изображение сюда',
  dragHint: 'Поддерживаются обычные форматы, после выбора можно обрезать',
});
