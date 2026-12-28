import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** vi-vn */
export default I18n.satisfies(zh).define({
  title: 'Cắt ảnh',
  failed: 'Cắt ảnh thất bại',
  invalidType: 'Định dạng ảnh không được hỗ trợ',
  maxFileSize: 'Dung lượng ảnh không được vượt quá {{size}}',
  zoomIn: 'Phóng to',
  zoomOut: 'Thu nhỏ',
  remove: 'Xóa',
  upload: 'Tải lên',
  select: 'Chọn ảnh',
  preview: 'Xem trước',
  dragTitle: 'Nhấp hoặc kéo ảnh vào đây',
  dragHint: 'Hỗ trợ định dạng ảnh phổ biến, chọn xong có thể cắt',
});
