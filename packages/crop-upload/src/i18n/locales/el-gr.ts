import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** el-gr */
export default I18n.satisfies(zh).define({
  title: 'Περικοπή εικόνας',
  failed: 'Η περικοπή απέτυχε',
  invalidType: 'Μη υποστηριζόμενη μορφή εικόνας',
  maxFileSize: 'Το μέγεθος της εικόνας δεν μπορεί να υπερβαίνει τα {{size}}',
  zoomIn: 'Μεγέθυνση',
  zoomOut: 'Σμίκρυνση',
  remove: 'Αφαίρεση',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
