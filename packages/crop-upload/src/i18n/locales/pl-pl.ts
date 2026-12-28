import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** pl-pl */
export default I18n.satisfies(zh).define({
  title: 'Przytnij obraz',
  failed: 'Przycinanie nie powiodło się',
  invalidType: 'Nieobsługiwany format obrazu',
  maxFileSize: 'Rozmiar obrazu nie może przekraczać {{size}}',
  zoomIn: 'Powiększ',
  zoomOut: 'Pomniejsz',
  remove: 'Usuń',
  upload: 'Prześlij',
  select: 'Wybierz obraz',
  preview: 'Podgląd',
  dragTitle: 'Kliknij lub przeciągnij obraz tutaj',
  dragHint: 'Obsługiwane popularne formaty, po wyborze można przyciąć',
});
