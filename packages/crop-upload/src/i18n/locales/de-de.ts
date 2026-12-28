import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** de-de */
export default I18n.satisfies(zh).define({
  title: 'Bild zuschneiden',
  failed: 'Zuschneiden fehlgeschlagen',
  invalidType: 'Nicht unterstütztes Bildformat',
  maxFileSize: 'Die Bildgröße darf {{size}} nicht überschreiten',
  zoomIn: 'Vergrößern',
  zoomOut: 'Verkleinern',
  remove: 'Entfernen',
  upload: 'Hochladen',
  select: 'Bild auswählen',
  preview: 'Vorschau',
  dragTitle: 'Klicken oder Bild hierher ziehen',
  dragHint: 'Gängige Bildformate, nach Auswahl zuschneiden',
});
