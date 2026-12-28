import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** lv-lv */
export default I18n.satisfies(zh).define({
  title: 'Apgriezt attēlu',
  failed: 'Neizdevās apgriezt',
  invalidType: 'Neatbalstīts attēla formāts',
  maxFileSize: 'Attēla izmērs nedrīkst pārsniegt {{size}}',
  zoomIn: 'Tuvināt',
  zoomOut: 'Tālināt',
  remove: 'Noņemt',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
