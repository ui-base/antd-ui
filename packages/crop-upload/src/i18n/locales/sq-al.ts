import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sq-al */
export default I18n.satisfies(zh).define({
  title: 'Prit imazhin',
  failed: 'Prerja dështoi',
  invalidType: 'Formati i imazhit nuk mbështetet',
  maxFileSize: 'Madhësia e imazhit nuk mund të kalojë {{size}}',
  zoomIn: 'Zmadho',
  zoomOut: 'Zvogëlo',
  remove: 'Hiq',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
