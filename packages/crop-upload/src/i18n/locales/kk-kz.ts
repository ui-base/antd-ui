import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** kk-kz */
export default I18n.satisfies(zh).define({
  title: 'Суретті қию',
  failed: 'Қию сәтсіз аяқталды',
  invalidType: 'Сурет пішіміне қолдау көрсетілмейді',
  maxFileSize: 'Сурет көлемі {{size}} шамасынан аспауы керек',
  zoomIn: 'Үлкейту',
  zoomOut: 'Кішірейту',
  remove: 'Жою',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
