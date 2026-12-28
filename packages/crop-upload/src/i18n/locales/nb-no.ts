import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** nb-no */
export default I18n.satisfies(zh).define({
  title: 'Beskjær bilde',
  failed: 'Beskjæring mislyktes',
  invalidType: 'Bildefomatet støttes ikke',
  maxFileSize: 'Bildet kan ikke være større enn {{size}}',
  zoomIn: 'Zoom inn',
  zoomOut: 'Zoom ut',
  remove: 'Fjern',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
