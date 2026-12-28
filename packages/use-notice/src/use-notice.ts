export type UseNoticeResult = {
  alert: (content: string) => Promise<void>;
  confirm: (content: string) => Promise<boolean>;
  toast: (content: string) => void;
  notification: (content: string) => void;
};

/** 脚手架占位，后续替换为正式实现。 */
export function useNotice(): UseNoticeResult {
  return {
    alert: async () => {},
    confirm: async () => false,
    toast: () => {},
    notification: () => {},
  };
}
