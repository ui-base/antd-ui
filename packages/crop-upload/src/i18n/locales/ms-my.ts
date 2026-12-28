import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ms-my */
export default I18n.satisfies(zh).define({
  title: 'Pangkas imej',
  failed: 'Gagal memangkas',
  invalidType: 'Format imej tidak disokong',
  maxFileSize: 'Saiz imej tidak boleh melebihi {{size}}',
  zoomIn: 'Zum masuk',
  zoomOut: 'Zum keluar',
  remove: 'Buang',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
