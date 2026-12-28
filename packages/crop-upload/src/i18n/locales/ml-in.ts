import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ml-in */
export default I18n.satisfies(zh).define({
  title: 'ചിത്രം ക്രോപ്പ് ചെയ്യുക',
  failed: 'ക്രോപ്പ് ചെയ്യാനായില്ല',
  invalidType: 'പിന്തുണയ്ക്കാത്ത ചിത്ര ഫോർമാറ്റ്',
  maxFileSize: 'ചിത്രത്തിന്റെ വലുപ്പം {{size}}-ൽ കൂടരുത്',
  zoomIn: 'വലുതാക്കുക',
  zoomOut: 'ചെറുതാക്കുക',
  remove: 'നീക്കം ചെയ്യുക',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
