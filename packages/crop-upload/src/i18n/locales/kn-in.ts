import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** kn-in */
export default I18n.satisfies(zh).define({
  title: 'ಚಿತ್ರವನ್ನು ಕತ್ತರಿಸಿ',
  failed: 'ಕತ್ತರಿಸುವಿಕೆ ವಿಫಲವಾಗಿದೆ',
  invalidType: 'ಬೆಂಬಲಿಸದ ಚಿತ್ರ ಸ್ವರೂಪ',
  maxFileSize: 'ಚಿತ್ರದ ಗಾತ್ರ {{size}} ಗಿಂತ ಹೆಚ್ಚಿರಬಾರದು',
  zoomIn: 'ಹಿಗ್ಗಿಸು',
  zoomOut: 'ಕುಗ್ಗಿಸು',
  remove: 'ತೆಗೆದುಹಾಕಿ',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
