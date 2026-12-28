import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ro-ro */
export default I18n.satisfies(zh).define({
  title: 'Decupează imaginea',
  failed: 'Decuparea a eșuat',
  invalidType: 'Format de imagine neacceptat',
  maxFileSize: 'Dimensiunea imaginii nu poate depăși {{size}}',
  zoomIn: 'Mărește',
  zoomOut: 'Micșorează',
  remove: 'Elimină',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
