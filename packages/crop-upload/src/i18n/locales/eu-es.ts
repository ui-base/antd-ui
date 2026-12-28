import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** eu-es */
export default I18n.satisfies(zh).define({
  title: 'Moztu irudia',
  failed: 'Ezin izan da moztu',
  invalidType: 'Irudi-formatua ez da onartzen',
  maxFileSize: 'Irudiaren tamainak ezin du {{size}} gainditu',
  zoomIn: 'Handitu',
  zoomOut: 'Txikitu',
  remove: 'Kendu',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
