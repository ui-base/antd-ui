import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** th-th */
export default I18n.satisfies(zh).define({
  title: 'ครอบตัดรูปภาพ',
  failed: 'ครอบตัดไม่สำเร็จ',
  invalidType: 'ไม่รองรับรูปแบบรูปภาพนี้',
  maxFileSize: 'ขนาดรูปภาพต้องไม่เกิน {{size}}',
  zoomIn: 'ขยาย',
  zoomOut: 'ย่อ',
  remove: 'ลบ',
  upload: 'อัปโหลด',
  select: 'เลือกรูป',
  preview: 'ดูตัวอย่าง',
  dragTitle: 'คลิกหรือลากรูปมาที่นี่',
  dragHint: 'รองรับไฟล์รูปทั่วไป เลือกแล้วจึงครอบตัด',
});
