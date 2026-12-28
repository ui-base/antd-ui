import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** id-id */
export default I18n.satisfies(zh).define({
  title: 'Pangkas gambar',
  failed: 'Gagal memangkas',
  invalidType: 'Format gambar tidak didukung',
  maxFileSize: 'Ukuran gambar tidak boleh melebihi {{size}}',
  zoomIn: 'Perbesar',
  zoomOut: 'Perkecil',
  remove: 'Hapus',
  upload: 'Unggah',
  select: 'Pilih gambar',
  preview: 'Pratinjau',
  dragTitle: 'Klik atau seret gambar ke sini',
  dragHint: 'Mendukung format gambar umum, pangkas setelah memilih',
});
