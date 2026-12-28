import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** is-is */
export default I18n.satisfies(zh).define({
  title: 'Skera mynd',
  failed: 'Klipun mistókst',
  invalidType: 'Myndasnið er ekki stutt',
  maxFileSize: 'Myndin má ekki vera stærri en {{size}}',
  zoomIn: 'Þysja inn',
  zoomOut: 'Þysja út',
  remove: 'Fjarlægja',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
