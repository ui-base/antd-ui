import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** be-by */
export default I18n.satisfies(zh).define({
  title: 'Абрэзаць выяву',
  failed: 'Не ўдалося абрэзаць',
  invalidType: 'Фармат выявы не падтрымліваецца',
  maxFileSize: 'Памер выявы не можа перавышаць {{size}}',
  zoomIn: 'Павялічыць',
  zoomOut: 'Паменшыць',
  remove: 'Выдаліць',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
