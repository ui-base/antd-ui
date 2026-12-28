import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** bn-bd */
export default I18n.satisfies(zh).define({
  title: 'ছবি ক্রপ করুন',
  failed: 'ক্রপ ব্যর্থ হয়েছে',
  invalidType: 'অসমর্থিত ছবির ফরম্যাট',
  maxFileSize: 'ছবির আকার {{size}}-এর বেশি হতে পারবে না',
  zoomIn: 'বড় করুন',
  zoomOut: 'ছোট করুন',
  remove: 'সরান',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
