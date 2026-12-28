import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sk-sk */
export default I18n.satisfies(zh).define({
  title: 'Orezať obrázok',
  failed: 'Orezanie zlyhalo',
  invalidType: 'Nepodporovaný formát obrázka',
  maxFileSize: 'Veľkosť obrázka nesmie prekročiť {{size}}',
  zoomIn: 'Priblížiť',
  zoomOut: 'Oddialiť',
  remove: 'Odstrániť',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
