import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** mr-in */
export default I18n.satisfies(zh).define({
  title: 'प्रतिमा क्रॉप करा',
  failed: 'क्रॉप अयशस्वी',
  invalidType: 'असमर्थित प्रतिमा स्वरूप',
  maxFileSize: 'प्रतिमेचा आकार {{size}} पेक्षा जास्त असू शकत नाही',
  zoomIn: 'मोठे करा',
  zoomOut: 'लहान करा',
  remove: 'काढा',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
