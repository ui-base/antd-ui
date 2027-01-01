import { AdaptivePagination } from '@antd-ui/adaptive-pagination';
import { useIsMobile } from '@antd-ui/config-provider';
import { Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space orientation="vertical" size="small" style={{ width: '100%' }}>
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

/** 演示 AdaptivePagination 在 PC / H5 下的翻页、跳页、总条数和每页条数。 */
export const AdaptivePaginationDemo: FC = () => {
  const isMobile = useIsMobile();
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCurrent, setTotalCurrent] = useState(1);

  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        电脑上与 antd Pagination 相同。切到 H5
        后只留左右箭头和当前页，长按箭头可看上一页、下一页。总数超过 50
        时，还可以改每页条数。
      </Typography.Text>
      <Scene
        title="基本翻页"
        desc="总数 35，不到 50，不显示每页条数。电脑上能看到全部页码。"
      >
        <AdaptivePagination defaultCurrent={1} pageSize={10} total={35} />
      </Scene>
      <Scene
        title="跳页和每页条数"
        desc="传入 showSizeChanger 和 showQuickJumper。电脑上可以改每页条数、跳页。手机上当前页变成输入框，输入页码后回车或点到别处就会跳转，仍可改每页条数。"
      >
        <AdaptivePagination
          current={current}
          pageSize={pageSize}
          total={86}
          showSizeChanger
          showQuickJumper
          onChange={(page, size) => {
            setCurrent(page);
            setPageSize(size);
          }}
        />
        <Typography.Text type="secondary">
          当前第 {current} 页，每页 {pageSize} 条。
        </Typography.Text>
      </Scene>
      <Scene
        title="显示总条数"
        desc="传入 showTotal。电脑和手机都会显示这段文字。不传时两端都不显示。总数 86，会顺带出现每页条数。"
      >
        <AdaptivePagination
          current={totalCurrent}
          pageSize={10}
          total={86}
          showTotal={(total) => `共 ${total} 条`}
          onChange={setTotalCurrent}
        />
      </Scene>
      <Scene
        title="总数刚过 50"
        desc="不传 showSizeChanger。总数 50 时不显示每页条数，总数 51 时显示。"
      >
        <AdaptivePagination defaultCurrent={1} pageSize={10} total={50} />
        <AdaptivePagination defaultCurrent={1} pageSize={10} total={51} />
      </Scene>
      <Scene
        title="只有一页"
        desc="上面照常显示分页。下面传了 hideOnSinglePage，只有一页时不渲染。"
      >
        <AdaptivePagination defaultCurrent={1} pageSize={10} total={8} />
        <AdaptivePagination hideOnSinglePage defaultCurrent={1} pageSize={10} total={8} />
      </Scene>
      <Scene title="禁用" desc="disabled 后不能翻页，也不能改每页条数。">
        <AdaptivePagination
          disabled
          defaultCurrent={2}
          pageSize={10}
          total={86}
          showSizeChanger
          showQuickJumper
        />
      </Scene>
      <Scene title="对齐" desc="传入 align 后，电脑和手机都按这个位置排。">
        <AdaptivePagination align="start" defaultCurrent={1} pageSize={10} total={35} />
        <AdaptivePagination align="center" defaultCurrent={1} pageSize={10} total={35} />
        <AdaptivePagination align="end" defaultCurrent={1} pageSize={10} total={35} />
      </Scene>
      <Scene
        title="按端对齐"
        desc="用 useIsMobile 分别传入 align。电脑上靠右，手机上居中。"
      >
        <AdaptivePagination
          align={isMobile ? 'center' : 'end'}
          defaultCurrent={1}
          pageSize={10}
          total={35}
        />
      </Scene>
    </Space>
  );
};
