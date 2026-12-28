import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** az-az */
export default I18n.satisfies(zh).define({
  title: 'Şəkli kəs',
  failed: 'Kəsmək alınmadı',
  invalidType: 'Şəkil formatı dəstəklənmir',
  maxFileSize: 'Şəkil ölçüsü {{size}} həddini keçə bilməz',
  zoomIn: 'Yaxınlaşdır',
  zoomOut: 'Uzaqlaşdır',
  remove: 'Sil',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
