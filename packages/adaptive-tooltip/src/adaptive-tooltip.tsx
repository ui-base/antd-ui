import type { FC, ReactNode } from 'react';

export type OwnProps = {
  title?: ReactNode;
  children?: ReactNode;
};

/** 脚手架占位，后续替换为正式实现。 */
export const AdaptiveTooltip: FC<OwnProps> = (props) => {
  return props.children;
};
