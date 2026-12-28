import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hu-hu */
export default I18n.satisfies(zh).define({
  title: 'Kép vágása',
  failed: 'A vágás sikertelen',
  invalidType: 'Nem támogatott képformátum',
  maxFileSize: 'A kép mérete nem lehet nagyobb, mint {{size}}',
  zoomIn: 'Nagyítás',
  zoomOut: 'Kicsinyítés',
  remove: 'Eltávolítás',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
