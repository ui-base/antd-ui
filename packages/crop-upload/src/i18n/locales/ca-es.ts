import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ca-es */
export default I18n.satisfies(zh).define({
  title: 'Retalla la imatge',
  failed: "No s'ha pogut retallar",
  invalidType: 'Format d’imatge no compatible',
  maxFileSize: 'La mida de la imatge no pot superar {{size}}',
  zoomIn: 'Apropa',
  zoomOut: 'Allunya',
  remove: 'Elimina',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
