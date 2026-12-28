import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** fi-fi */
export default I18n.satisfies(zh).define({
  title: 'Rajaa kuva',
  failed: 'Rajaus epäonnistui',
  invalidType: 'Kuvatiedostomuotoa ei tueta',
  maxFileSize: 'Kuvan koko ei saa ylittää {{size}}',
  zoomIn: 'Lähennä',
  zoomOut: 'Loitonna',
  remove: 'Poista',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
