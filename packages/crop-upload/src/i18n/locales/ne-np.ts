import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ne-np */
export default I18n.satisfies(zh).define({
  title: 'तस्बिर क्रप गर्नुहोस्',
  failed: 'क्रप असफल भयो',
  invalidType: 'असमर्थित छवि ढाँचा',
  maxFileSize: 'छविको आकार {{size}} भन्दा बढी हुन सक्दैन',
  zoomIn: 'ठूलो बनाउनुहोस्',
  zoomOut: 'सानो बनाउनुहोस्',
  remove: 'हटाउनुहोस्',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
