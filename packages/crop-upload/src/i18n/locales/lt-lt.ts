import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** lt-lt */
export default I18n.satisfies(zh).define({
  title: 'Apkarpyti vaizdą',
  failed: 'Nepavyko apkarpyti',
  invalidType: 'Nepalaikomas vaizdo formatas',
  maxFileSize: 'Vaizdo dydis negali viršyti {{size}}',
  zoomIn: 'Priartinti',
  zoomOut: 'Atitolinti',
  remove: 'Pašalinti',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
