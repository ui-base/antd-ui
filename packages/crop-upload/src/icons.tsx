import type { FC, ReactNode, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const Icon: FC<IconProps & { children: ReactNode }> = (props) => {
  const { children, ...rest } = props;
  return (
    <svg
      viewBox="64 64 896 896"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
};

/** 加号图标。 */
export const PlusIcon: FC<IconProps> = (props) => {
  return (
    <Icon {...props}>
      <path d="M482 152h60c4.4 0 8 3.6 8 8v704c0 4.4-3.6 8-8 8h-60c-4.4 0-8-3.6-8-8V160c0-4.4 3.6-8 8-8z" />
      <path d="M176 474h672c4.4 0 8 3.6 8 8v60c0 4.4-3.6 8-8 8H176c-4.4 0-8-3.6-8-8v-60c0-4.4 3.6-8 8-8z" />
    </Icon>
  );
};

/** 相机图标，用于头像入口。 */
export const CameraIcon: FC<IconProps> = (props) => {
  return (
    <Icon {...props}>
      <path d="M864 260H728l-32.4-90.8A32.07 32.07 0 00665.4 148H358.6c-13.5 0-25.6 8.5-30.2 21.2L296 260H160c-44.2 0-80 35.8-80 80v456c0 44.2 35.8 80 80 80h704c44.2 0 80-35.8 80-80V340c0-44.2-35.8-80-80-80zM512 716c-88.4 0-160-71.6-160-160s71.6-160 160-160 160 71.6 160 160-71.6 160-160 160zm0-256c-53 0-96 43-96 96s43 96 96 96 96-43 96-96-43-96-96-96z" />
    </Icon>
  );
};

/** 上传图标，用于按钮入口。 */
export const UploadIcon: FC<IconProps> = (props) => {
  return (
    <Icon {...props}>
      <path d="M400 317.7h73.9V656c0 4.4 3.6 8 8 8h60c4.4 0 8-3.6 8-8V317.7H624c6.7 0 10.4-7.7 6.3-12.9L518.3 163a8 8 0 00-12.6 0l-112 141.7c-4.1 5.3-.4 13 6.3 13z" />
      <path d="M878 626h-60c-4.4 0-8 3.6-8 8v154H214V634c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v198c0 17.7 14.3 32 32 32h684c17.7 0 32-14.3 32-32V634c0-4.4-3.6-8-8-8z" />
    </Icon>
  );
};

/** 收件箱图标，用于拖拽上传。 */
export const InboxIcon: FC<IconProps> = (props) => {
  return (
    <Icon {...props}>
      <path d="M885.2 446.3l-.2-.8-112.2-285.1c-5-16.1-19.9-27.2-36.8-27.2H281.2c-17 0-32.1 11.3-36.9 27.6L139.4 443l-.3.7-.2.8c-1.3 4.9-1.7 9.9-1 14.8-.1 1.6-.2 3.2-.2 4.8V830c0 17.7 14.3 32 32 32h704c17.7 0 32-14.3 32-32V464.3c0-1.5-.1-3.1-.2-4.6.7-4.9.3-9.9-1-14.8zM430.8 612.3h-96.7c-5.2 0-9.4 4.2-9.4 9.4v51.8c0 5.2 4.2 9.4 9.4 9.4h96.7c5.2 0 9.4-4.2 9.4-9.4v-51.8c0-5.2-4.2-9.4-9.4-9.4zm274.3 0h-96.7c-5.2 0-9.4 4.2-9.4 9.4v51.8c0 5.2 4.2 9.4 9.4 9.4h96.7c5.2 0 9.4-4.2 9.4-9.4v-51.8c0-5.2-4.2-9.4-9.4-9.4zM792 545H232V465.4l84.3-214.2h391.4L792 465.4V545z" />
    </Icon>
  );
};

/** 加载中图标。 */
export const LoadingIcon: FC<IconProps> = (props) => {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      aria-hidden
      focusable="false"
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="2.5"
      />
      <path
        d="M21 12a9 9 0 00-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

/** 预览图标。 */
export const EyeIcon: FC<IconProps> = (props) => {
  return (
    <Icon {...props}>
      <path d="M942.2 486.2C847.4 286.5 704.1 186 512 186c-192.2 0-335.4 100.5-430.2 300.3a60.3 60.3 0 000 51.5C176.6 737.5 319.9 838 512 838c192.2 0 335.4-100.5 430.2-300.3 7.7-16.2 7.7-35 0-51.5zM512 766c-161.3 0-279.4-81.8-362.7-254C232.6 339.8 350.7 258 512 258c161.3 0 279.4 81.8 362.7 254C791.5 684.2 673.4 766 512 766zm-4-430c-97.2 0-176 78.8-176 176s78.8 176 176 176 176-78.8 176-176-78.8-176-176-176zm0 288c-61.9 0-112-50.1-112-112s50.1-112 112-112 112 50.1 112 112-50.1 112-112 112z" />
    </Icon>
  );
};

/** 删除图标。 */
export const DeleteIcon: FC<IconProps> = (props) => {
  return (
    <Icon {...props}>
      <path d="M360 184h-8c4.4 0 8-3.6 8-8v8h304v-8c0 4.4 3.6 8 8 8h-8v72h72v-80c0-35.3-28.7-64-64-64H352c-35.3 0-64 28.7-64 64v80h72v-72zm504 72H160c-17.7 0-32 14.3-32 32v32c0 4.4 3.6 8 8 8h60.4l24.7 523c1.6 34.1 29.8 61 63.9 61h454c34.2 0 62.3-26.8 63.9-61l24.7-523H888c4.4 0 8-3.6 8-8v-32c0-17.7-14.3-32-32-32zM731.3 840H292.7l-24.2-512h487l-24.2 512z" />
    </Icon>
  );
};
