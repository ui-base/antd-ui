import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** tr-tr */
export default I18n.satisfies(zh).define({
  title: 'Görseli kırp',
  failed: 'Kırpma başarısız',
  invalidType: 'Desteklenmeyen görsel biçimi',
  maxFileSize: 'Görsel boyutu {{size}} değerini aşamaz',
  zoomIn: 'Yakınlaştır',
  zoomOut: 'Uzaklaştır',
  remove: 'Kaldır',
  upload: 'Yükle',
  select: 'Görsel seç',
  preview: 'Önizle',
  dragTitle: 'Tıklayın veya görseli buraya sürükleyin',
  dragHint: 'Yaygın görsel biçimleri, seçtikten sonra kırpın',
});
