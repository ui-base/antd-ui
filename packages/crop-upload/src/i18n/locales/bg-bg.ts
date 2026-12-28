import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** bg-bg */
export default I18n.satisfies(zh).define({
  title: 'Изрязване на изображение',
  failed: 'Изрязването не бе успешно',
  invalidType: 'Неподдържан формат на изображение',
  maxFileSize: 'Размерът на изображението не може да надвишава {{size}}',
  zoomIn: 'Увеличаване',
  zoomOut: 'Намаляване',
  remove: 'Премахване',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
