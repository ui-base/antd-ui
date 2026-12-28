import type { FC, ReactNode } from 'react';

export type OwnProps = {
  children?: ReactNode;
};

/** 脚手架占位，后续替换为正式实现。 */
export const ConfigProvider: FC<OwnProps> = (props) => {
  return props.children;
};
