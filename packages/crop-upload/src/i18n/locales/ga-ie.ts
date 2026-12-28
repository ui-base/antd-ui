import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ga-ie */
export default I18n.satisfies(zh).define({
  title: 'Bearr íomhá',
  failed: 'Theip ar an mbearradh',
  invalidType: 'Formáid íomhá gan tacaíocht',
  maxFileSize: 'Ní féidir leis an íomhá a bheith níos mó ná {{size}}',
  zoomIn: 'Zúmáil isteach',
  zoomOut: 'Zúmáil amach',
  remove: 'Bain',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
