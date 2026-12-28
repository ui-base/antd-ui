import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** es-es */
export default I18n.satisfies(zh).define({
  title: 'Recortar imagen',
  failed: 'Error al recortar',
  invalidType: 'Formato de imagen no compatible',
  maxFileSize: 'El tamaño de la imagen no puede superar {{size}}',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  remove: 'Eliminar',
  upload: 'Subir',
  select: 'Elegir imagen',
  preview: 'Vista previa',
  dragTitle: 'Haz clic o arrastra una imagen aquí',
  dragHint: 'Formatos de imagen habituales, recorta después de elegir',
});
