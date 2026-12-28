import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** tk-tm */
export default I18n.satisfies(zh).define({
  title: 'Suraty kes',
  failed: 'Kesmek başa barmady',
  invalidType: 'Surat formaty goldanylmaýar',
  maxFileSize: 'Suratyň göwrümi {{size}}-den uly bolmaly däl',
  zoomIn: 'Ulalt',
  zoomOut: 'Kiçelt',
  remove: 'Poz',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
