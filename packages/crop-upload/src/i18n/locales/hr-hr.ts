import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hr-hr */
export default I18n.satisfies(zh).define({
  title: 'Obreži sliku',
  failed: 'Obrezivanje nije uspjelo',
  invalidType: 'Nepodržani format slike',
  maxFileSize: 'Veličina slike ne smije premašiti {{size}}',
  zoomIn: 'Povećaj',
  zoomOut: 'Smanji',
  remove: 'Ukloni',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
