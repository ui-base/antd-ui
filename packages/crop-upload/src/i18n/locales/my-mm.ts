import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** my-mm */
export default I18n.satisfies(zh).define({
  title: 'ပုံကို ဖြတ်ညှပ်ရန်',
  failed: 'ဖြတ်ညှပ်မှု မအောင်မြင်ပါ',
  invalidType: 'ပုံဖော်မတ်ကို မပံ့ပိုးပါ',
  maxFileSize: 'ပုံအရွယ်အစားသည် {{size}} ထက် မပိုရပါ',
  zoomIn: 'ချဲ့ရန်',
  zoomOut: 'ချုံ့ရန်',
  remove: 'ဖယ်ရှားရန်',
  upload: 'Upload',
  select: 'Select image',
  preview: 'Preview',
  dragTitle: 'Click or drag image to this area',
  dragHint: 'Common image formats supported, crop after selecting',
});
