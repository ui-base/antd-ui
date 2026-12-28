import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hy-am */
export default I18n.satisfies(zh).define({
  title: 'Կտրել պատկերը',
  failed: 'Կտրումը ձախողվեց',
  invalidType: 'Պատկերի ձևաչափը չի աջակցվում',
  maxFileSize: 'Պատկերի չափը չի կարող գերազանցել {{size}}',
  zoomIn: 'Մեծացնել',
  zoomOut: 'Փոքրացնել',
  remove: 'Հեռացնել',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
