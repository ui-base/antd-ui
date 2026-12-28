import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sv-se */
export default I18n.satisfies(zh).define({
  title: 'Beskär bild',
  failed: 'Beskärningen misslyckades',
  invalidType: 'Bildformatet stöds inte',
  maxFileSize: 'Bilden får inte vara större än {{size}}',
  zoomIn: 'Zooma in',
  zoomOut: 'Zooma ut',
  remove: 'Ta bort',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
