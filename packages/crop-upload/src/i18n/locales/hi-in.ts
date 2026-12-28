import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hi-in */
export default I18n.satisfies(zh).define({
  title: 'छवि काटें',
  failed: 'काटना विफल रहा',
  invalidType: 'असमर्थित छवि प्रारूप',
  maxFileSize: 'छवि का आकार {{size}} से अधिक नहीं होना चाहिए',
  zoomIn: 'ज़ूम इन',
  zoomOut: 'ज़ूम आउट',
  remove: 'हटाएँ',
  upload: 'अपलोड',
  select: 'चित्र चुनें',
  preview: 'पूर्वावलोकन',
  dragTitle: 'क्लिक करें या चित्र यहाँ खींचें',
  dragHint: 'सामान्य छवि प्रारूप समर्थित, चुनने के बाद काटें',
});
