import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ta-in */
export default I18n.satisfies(zh).define({
  title: 'படத்தை வெட்டு',
  failed: 'வெட்டுதல் தோல்வியடைந்தது',
  invalidType: 'ஆதரிக்கப்படாத பட வடிவம்',
  maxFileSize: 'பட அளவு {{size}}-ஐ விட அதிகமாக இருக்கக்கூடாது',
  zoomIn: 'பெரிதாக்கு',
  zoomOut: 'சிறிதாக்கு',
  remove: 'அகற்று',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
