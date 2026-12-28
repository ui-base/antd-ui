import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** gl-es */
export default I18n.satisfies(zh).define({
  title: 'Recortar imaxe',
  failed: 'Erro ao recortar',
  invalidType: 'Formato de imaxe non compatible',
  maxFileSize: 'O tamaño da imaxe non pode superar {{size}}',
  zoomIn: 'Achegar',
  zoomOut: 'Afastar',
  remove: 'Eliminar',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
