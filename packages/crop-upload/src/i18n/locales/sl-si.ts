import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sl-si */
export default I18n.satisfies(zh).define({
  title: 'Obreži sliko',
  failed: 'Obrezovanje ni uspelo',
  invalidType: 'Nepodprta oblika slike',
  maxFileSize: 'Velikost slike ne sme preseči {{size}}',
  zoomIn: 'Povečaj',
  zoomOut: 'Pomanjšaj',
  remove: 'Odstrani',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
