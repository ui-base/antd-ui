import { isValidElement, type ReactNode } from 'react';
import type {
  AlertOptions,
  ConfirmOptions,
  NotificationOptions,
  ToastOptions,
} from './types';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !isValidElement(value)
  );
}

function hasAnyKey(value: Record<string, unknown>, keys: string[]): boolean {
  return keys.some((key) => key in value);
}

const styleKeys = ['className', 'classNames', 'styles'];
const alertKeys = [
  'title',
  'content',
  'okText',
  'onOk',
  'type',
  'maskClosable',
  ...styleKeys,
];
const confirmKeys = [...alertKeys, 'cancelText', 'onCancel', 'danger'];
const toastKeys = ['content', 'type', 'duration', ...styleKeys];
const notificationKeys = ['title', 'content', 'type', 'duration', ...styleKeys];

/** 将 alert 入参规范为选项对象。 */
export function normalizeAlert(input: ReactNode | AlertOptions): AlertOptions {
  if (isPlainObject(input) && hasAnyKey(input, alertKeys)) {
    return input as AlertOptions;
  }
  return { content: input as ReactNode };
}

/** 将 confirm 入参规范为选项对象。 */
export function normalizeConfirm(input: ReactNode | ConfirmOptions): ConfirmOptions {
  if (isPlainObject(input) && hasAnyKey(input, confirmKeys)) {
    return input as ConfirmOptions;
  }
  return { content: input as ReactNode };
}

/** 将 toast 入参规范为选项对象。 */
export function normalizeToast(input: ReactNode | ToastOptions): ToastOptions {
  if (isPlainObject(input) && hasAnyKey(input, toastKeys)) {
    return input as ToastOptions;
  }
  return { content: input as ReactNode };
}

/** 将 notification 入参规范为选项对象。 */
export function normalizeNotification(
  input: ReactNode | NotificationOptions,
): NotificationOptions {
  if (isPlainObject(input) && hasAnyKey(input, notificationKeys)) {
    return input as NotificationOptions;
  }
  return { title: input as ReactNode };
}
