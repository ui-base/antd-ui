import { useConfig, useTranslate } from '@antd-ui/config-provider';
import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import { App, theme } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { i18n } from './i18n/index';
import { resolveLocaleCode, resolveNoticeTexts } from './locale';
import { mergeNoticeStyleConfig } from './merge-style';
import { MobileDialogActions } from './mobile-dialog-actions';
import {
  pickSemanticClass,
  pickSemanticStyle,
  resolveMobileDialogWidth,
} from './semantic';
import { showMobileToast } from './mobile-toast';
import {
  normalizeAlert,
  normalizeConfirm,
  normalizeNotification,
  normalizeToast,
} from './normalize';
import { lockPageScroll } from './page-lock';
import { ensureNoticeStyles } from './styles';
import { createNoticeTokenStyle } from './token';
import type {
  AlertOptions,
  ConfirmOptions,
  NoticeType,
  NotificationOptions,
  ToastOptions,
  UseNoticeOptions,
  UseNoticeResult,
} from './types';

function resolveAlertOpen(
  modal: ReturnType<typeof App.useApp>['modal'],
  type: NoticeType,
) {
  if (type === 'warning') {
    return modal.warning;
  }
  if (type === 'error') {
    return modal.error;
  }
  if (type === 'success') {
    return modal.success;
  }
  return modal.info;
}

function assertAppReady(modal: ReturnType<typeof App.useApp>['modal']): void {
  if (typeof modal.confirm !== 'function') {
    throw new Error('useNotice 必须在 antd 的 App 组件内使用');
  }
}

function pickStyleConfig(config?: NoticeStyleConfig): NoticeStyleConfig {
  return {
    className: config?.className,
    classNames: config?.classNames,
    styles: config?.styles,
  };
}

function omitStyleConfig<T extends NoticeStyleConfig>(
  options: T,
): Omit<T, keyof NoticeStyleConfig> {
  const { className, classNames, styles, ...rest } = options;
  void className;
  void classNames;
  void styles;
  return rest;
}

function mergeClassName(...values: Array<string | undefined>): string | undefined {
  const className = values.filter(Boolean).join(' ');
  return className || undefined;
}

function mergeStyle(
  ...values: Array<CSSProperties | undefined>
): CSSProperties | undefined {
  const styles = values.filter(Boolean);
  if (styles.length === 0) {
    return undefined;
  }
  return Object.assign({}, ...styles);
}

/**
 * 响应式反馈 Hook。PC 使用 antd Modal / Message / Notification，
 * H5 使用更贴近移动端的对话框与轻提示。
 *
 * 需放在 antd `App` 内使用。端类型与语言默认读取
 * `@antd-ui/config-provider`。按钮文字默认走内置 i18n，也可通过
 * `texts`、单次调用的 `okText` / `cancelText` 覆盖。
 *
 * 外观默认跟随 antd token。需要局部调整时，可在
 * `ConfigProvider`、`useNotice` 或单次调用上覆盖 `className` /
 * `classNames` / `styles`。
 */
export function useNotice(options?: UseNoticeOptions): UseNoticeResult {
  const { isMobile, language, fallbackLanguage, components } = useConfig();
  const { token } = theme.useToken();
  const { modal, message, notification } = App.useApp();
  const translate = useTranslate(i18n);
  const locale = resolveLocaleCode(options?.locale ?? language, fallbackLanguage);
  const [packVersion, setPackVersion] = useState(0);
  const texts = options?.locale
    ? resolveNoticeTexts({
        locale,
        texts: options.texts,
      })
    : {
        ok: options?.texts?.ok ?? translate('ok'),
        cancel: options?.texts?.cancel ?? translate('cancel'),
        iSee: options?.texts?.iSee ?? translate('iSee'),
      };
  const tokenStyle = useMemo(() => createNoticeTokenStyle(token), [token]);
  const hookStyle = useMemo(
    () => mergeNoticeStyleConfig(components?.notice, pickStyleConfig(options)),
    [components?.notice, options],
  );

  useEffect(() => {
    ensureNoticeStyles();
  }, []);

  useEffect(() => {
    let cancelled = false;
    void i18n.changeLanguage(locale).then(() => {
      if (!cancelled) {
        setPackVersion((value) => value + 1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return useMemo(() => {
    const resolveStyle = (call?: NoticeStyleConfig) => {
      return mergeNoticeStyleConfig(hookStyle, pickStyleConfig(call));
    };

    const showMobileDialog = (
      dialogOptions: ConfirmOptions,
      mode: 'alert' | 'confirm',
      settle: (confirmed: boolean) => void,
      fail: (error: unknown) => void,
    ) => {
      const { maskClosable, type, danger, onOk, onCancel, ...dialogRest } = dialogOptions;
      const rest = omitStyleConfig(dialogRest);
      const styleConfig = resolveStyle(dialogOptions);
      const actionText =
        dialogOptions.okText || (mode === 'alert' ? texts.iSee : texts.ok);
      const unlockPage = lockPageScroll();

      const hook = modal.confirm({
        ...rest,
        centered: true,
        icon: null,
        width: resolveMobileDialogWidth(styleConfig.styles),
        mask: { closable: maskClosable ?? true },
        className: mergeClassName(
          'antd-ui-notice-modal',
          styleConfig.className,
          pickSemanticClass(styleConfig.classNames, 'root', 'modal'),
        ),
        classNames: {
          container: mergeClassName(
            'antd-ui-notice-container',
            styleConfig.classNames?.container,
          ),
          header: styleConfig.classNames?.header,
          body: mergeClassName(
            'antd-ui-notice-body',
            pickSemanticClass(styleConfig.classNames, 'body', 'content'),
          ),
          title: styleConfig.classNames?.title,
        },
        style: mergeStyle(
          tokenStyle,
          pickSemanticStyle(styleConfig.styles, 'root', 'modal'),
        ),
        styles: {
          container: styleConfig.styles?.container,
          header: styleConfig.styles?.header,
          title: styleConfig.styles?.title,
          body: pickSemanticStyle(styleConfig.styles, 'body', 'content'),
        },
        footer: (
          <MobileDialogActions
            mode={mode}
            type={type}
            danger={danger}
            okText={actionText}
            cancelText={dialogOptions.cancelText || texts.cancel}
            classNames={styleConfig.classNames}
            styles={styleConfig.styles}
            onOk={async () => {
              try {
                await onOk?.();
                hook.destroy();
                unlockPage();
                settle(true);
              } catch (error) {
                fail(error);
              }
            }}
            onCancel={async () => {
              try {
                await onCancel?.();
                hook.destroy();
                unlockPage();
                settle(false);
              } catch (error) {
                fail(error);
              }
            }}
          />
        ),
        onCancel: async () => {
          try {
            await onCancel?.();
            unlockPage();
            settle(false);
          } catch (error) {
            fail(error);
          }
        },
        afterClose: unlockPage,
      });
    };

    const alert = (input: ReactNode | AlertOptions) => {
      try {
        assertAppReady(modal);
      } catch (error) {
        return Promise.reject(error);
      }
      ensureNoticeStyles();
      const dialogOptions = normalizeAlert(input);

      return new Promise<void>((resolve, reject) => {
        const settle = () => {
          resolve();
        };

        if (isMobile) {
          showMobileDialog(dialogOptions, 'alert', settle, reject);
          return;
        }

        const { type = 'info', maskClosable, onOk, ...dialogRest } = dialogOptions;
        const rest = omitStyleConfig(dialogRest);
        const styleConfig = resolveStyle(dialogOptions);
        const open = resolveAlertOpen(modal, type);
        const unlockPage = lockPageScroll();
        open({
          ...rest,
          centered: true,
          mask: { closable: maskClosable ?? true },
          className: mergeClassName(
            styleConfig.className,
            pickSemanticClass(styleConfig.classNames, 'root', 'modal'),
          ),
          classNames: {
            container: styleConfig.classNames?.container,
            header: styleConfig.classNames?.header,
            body: pickSemanticClass(styleConfig.classNames, 'body', 'content'),
            footer: pickSemanticClass(styleConfig.classNames, 'footer', 'actions'),
            title: styleConfig.classNames?.title,
          },
          style: pickSemanticStyle(styleConfig.styles, 'root', 'modal'),
          styles: {
            container: styleConfig.styles?.container,
            header: styleConfig.styles?.header,
            title: styleConfig.styles?.title,
            body: pickSemanticStyle(styleConfig.styles, 'body', 'content'),
            footer: pickSemanticStyle(styleConfig.styles, 'footer', 'actions'),
          },
          okText: dialogOptions.okText || texts.iSee,
          okButtonProps: {
            className: styleConfig.classNames?.okButton,
            style: styleConfig.styles?.okButton,
          },
          onOk: async () => {
            try {
              await onOk?.();
              unlockPage();
              settle();
            } catch (error) {
              reject(error);
              throw error;
            }
          },
          onCancel: () => {
            unlockPage();
            settle();
          },
          afterClose: unlockPage,
        });
      });
    };

    const confirm = (input: ReactNode | ConfirmOptions) => {
      try {
        assertAppReady(modal);
      } catch (error) {
        return Promise.reject(error);
      }
      ensureNoticeStyles();
      const dialogOptions = normalizeConfirm(input);

      return new Promise<boolean>((resolve, reject) => {
        let settled = false;
        const settle = (confirmed: boolean) => {
          if (settled) {
            return;
          }
          settled = true;
          resolve(confirmed);
        };

        if (isMobile) {
          showMobileDialog(dialogOptions, 'confirm', settle, reject);
          return;
        }

        const { maskClosable, onOk, onCancel, danger, ...dialogRest } = dialogOptions;
        const rest = omitStyleConfig(dialogRest);
        const styleConfig = resolveStyle(dialogOptions);
        const unlockPage = lockPageScroll();
        modal.confirm({
          ...rest,
          centered: true,
          mask: { closable: maskClosable ?? true },
          className: mergeClassName(
            styleConfig.className,
            pickSemanticClass(styleConfig.classNames, 'root', 'modal'),
          ),
          classNames: {
            container: styleConfig.classNames?.container,
            header: styleConfig.classNames?.header,
            body: pickSemanticClass(styleConfig.classNames, 'body', 'content'),
            footer: pickSemanticClass(styleConfig.classNames, 'footer', 'actions'),
            title: styleConfig.classNames?.title,
          },
          style: pickSemanticStyle(styleConfig.styles, 'root', 'modal'),
          styles: {
            container: styleConfig.styles?.container,
            header: styleConfig.styles?.header,
            title: styleConfig.styles?.title,
            body: pickSemanticStyle(styleConfig.styles, 'body', 'content'),
            footer: pickSemanticStyle(styleConfig.styles, 'footer', 'actions'),
          },
          okText: dialogOptions.okText || texts.ok,
          cancelText: dialogOptions.cancelText || texts.cancel,
          okButtonProps: {
            danger,
            className: styleConfig.classNames?.okButton,
            style: styleConfig.styles?.okButton,
          },
          cancelButtonProps: {
            className: styleConfig.classNames?.cancelButton,
            style: styleConfig.styles?.cancelButton,
          },
          onOk: async () => {
            try {
              await onOk?.();
              unlockPage();
              settle(true);
            } catch (error) {
              reject(error);
              throw error;
            }
          },
          onCancel: async () => {
            try {
              await onCancel?.();
              unlockPage();
              settle(false);
            } catch (error) {
              reject(error);
              throw error;
            }
          },
          afterClose: unlockPage,
        });
      });
    };

    const toast = (input: ReactNode | ToastOptions) => {
      assertAppReady(modal);
      const toastOptions = normalizeToast(input);
      const { content, type = 'info', duration = 2000 } = toastOptions;
      const styleConfig = resolveStyle(toastOptions);

      if (isMobile) {
        showMobileToast(content, type, duration, {
          ...styleConfig,
          tokenStyle,
        });
        return;
      }

      message.open({
        type,
        content,
        duration: duration / 1000,
        className: mergeClassName(
          styleConfig.className,
          pickSemanticClass(styleConfig.classNames, 'root', 'toast'),
        ),
        classNames: {
          root: pickSemanticClass(styleConfig.classNames, 'root', 'toast'),
          icon: pickSemanticClass(styleConfig.classNames, 'icon', 'toastIcon'),
          title: pickSemanticClass(styleConfig.classNames, 'title', 'toastContent'),
        },
        style: pickSemanticStyle(styleConfig.styles, 'root', 'toast'),
        styles: {
          root: pickSemanticStyle(styleConfig.styles, 'root', 'toast'),
          icon: pickSemanticStyle(styleConfig.styles, 'icon', 'toastIcon'),
          title: pickSemanticStyle(styleConfig.styles, 'title', 'toastContent'),
        },
      });
    };

    const notify = (input: ReactNode | NotificationOptions) => {
      assertAppReady(modal);
      ensureNoticeStyles();
      const notificationOptions = normalizeNotification(input);
      const { title, content, type = 'info', duration = 4500 } = notificationOptions;
      const styleConfig = resolveStyle(notificationOptions);

      notification.open({
        type,
        title,
        description: content,
        duration: duration / 1000,
        placement: isMobile ? 'top' : 'topRight',
        className: mergeClassName(
          isMobile ? 'antd-ui-notice-mobile' : undefined,
          styleConfig.className,
          pickSemanticClass(styleConfig.classNames, 'root', 'notification'),
        ),
        classNames: {
          root: pickSemanticClass(styleConfig.classNames, 'root', 'notification'),
          title: styleConfig.classNames?.title,
          description: pickSemanticClass(
            styleConfig.classNames,
            'description',
            'content',
          ),
          icon: styleConfig.classNames?.icon,
        },
        style: mergeStyle(
          isMobile ? tokenStyle : undefined,
          pickSemanticStyle(styleConfig.styles, 'root', 'notification'),
        ),
        styles: {
          root: pickSemanticStyle(styleConfig.styles, 'root', 'notification'),
          title: styleConfig.styles?.title,
          description: pickSemanticStyle(styleConfig.styles, 'description', 'content'),
          icon: styleConfig.styles?.icon,
        },
      });
    };

    return { alert, confirm, toast, notification: notify, isMobile };
  }, [
    hookStyle,
    isMobile,
    message,
    modal,
    notification,
    packVersion,
    texts,
    tokenStyle,
    translate,
  ]);
}
