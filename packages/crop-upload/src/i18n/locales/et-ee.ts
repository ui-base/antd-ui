import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** et-ee */
export default I18n.satisfies(zh).define({
  title: 'Kärbi pilti',
  failed: 'Kärpimine ebaõnnestus',
  invalidType: 'Pilti vormingut ei toetata',
  maxFileSize: 'Pildi maht ei tohi ületada {{size}}',
  zoomIn: 'Suurenda',
  zoomOut: 'Vähenda',
  remove: 'Eemalda',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
