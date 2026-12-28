import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** da-dk */
export default I18n.satisfies(zh).define({
  title: 'Beskær billede',
  failed: 'Beskæring mislykkedes',
  invalidType: 'Billedformatet understøttes ikke',
  maxFileSize: 'Billedet må ikke være større end {{size}}',
  zoomIn: 'Zoom ind',
  zoomOut: 'Zoom ud',
  remove: 'Fjern',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
