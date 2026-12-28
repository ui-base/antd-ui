import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** cs-cz */
export default I18n.satisfies(zh).define({
  title: 'Oříznout obrázek',
  failed: 'Oříznutí se nezdařilo',
  invalidType: 'Nepodporovaný formát obrázku',
  maxFileSize: 'Velikost obrázku nesmí překročit {{size}}',
  zoomIn: 'Přiblížit',
  zoomOut: 'Oddálit',
  remove: 'Odstranit',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
