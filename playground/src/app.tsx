import { AdaptiveDatePicker, AdaptiveTimePicker } from '@antd-ui/adaptive-date-picker';
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import {
  ConfigProvider,
  I18N_LANGUAGES,
  useConfig,
  type I18nLanguage,
} from '@antd-ui/config-provider';
import { TiptapDemo } from './tiptap-demo';
import { useNotice } from '@antd-ui/use-notice';
import {
  App as AntdApp,
  Button,
  Collapse,
  Layout,
  Segmented,
  Space,
  Switch,
  Typography,
  theme,
} from 'antd';
import type { ConfigProviderProps } from 'antd';
import { useEffect, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { AdaptiveDrawerDemo } from './adaptive-drawer-demo';
import { AdaptiveModalDemo } from './adaptive-modal-demo';
import { AdaptiveSelectDemo } from './adaptive-select-demo';
import { AdaptivePaginationDemo } from './adaptive-pagination-demo';
import { AdaptiveTableDemo } from './adaptive-table-demo';
import { AdaptiveTabsDemo } from './adaptive-tabs-demo';
import { AdaptiveTooltipDemo } from './adaptive-tooltip-demo';
import { AmountInputDemo } from './amount-input-demo';
import { VerificationCodeDemo } from './verification-code-demo';
import { CopyDemo } from './copy-demo';
import { ScrollView } from '@antd-ui/scrollview';
import { ScrollViewDemo } from './scrollview-demo';
import { CropUploadDemo } from './crop-upload-demo';
import { loadAntdLocale } from './load-antd-locale';
import { QuantityInputDemo } from './quantity-input-demo';

type Locale = NonNullable<ConfigProviderProps['locale']>;

const languageNames = new Intl.DisplayNames(['zh-CN'], { type: 'language' });

const languageOptions = I18N_LANGUAGES.map((code) => ({
  value: code,
  label: `${code} · ${languageNames.of(code) ?? code}`,
}));

function NoticeDemo() {
  const notice = useNotice();
  const config = useConfig();
  const [confirmResult, setConfirmResult] = useState('尚未确认');

  return (
    <Space orientation="vertical" size="medium">
      <Typography.Text type="secondary">
        当前端：{config.isMobile ? 'H5' : 'PC'}，语言：{config.language}
        。按钮文字默认走内置 i18n，也可在调用时传入。
      </Typography.Text>
      <Space wrap>
        <Button onClick={() => notice.toast('已保存')}>toast</Button>
        <Button onClick={() => notice.toast({ content: '保存成功', type: 'success' })}>
          toast success
        </Button>
        <Button onClick={() => notice.toast({ content: '保存失败', type: 'error' })}>
          toast error
        </Button>
        <Button onClick={() => notice.alert({ title: '提示', content: '操作已完成' })}>
          alert
        </Button>
        <Button
          onClick={() =>
            notice.alert({
              title: '自定义按钮',
              content: '这次传入了 okText',
              okText: '关闭',
            })
          }
        >
          alert 自定义文字
        </Button>
        <Button
          onClick={async () => {
            const ok = await notice.confirm({
              title: '删除确认',
              content: '删除后不可恢复',
            });
            setConfirmResult(ok ? '已确认' : '已取消');
          }}
        >
          confirm
        </Button>
        <Button
          danger
          onClick={async () => {
            const ok = await notice.confirm({
              title: '删除确认',
              content: '删除后不可恢复',
              okText: '删除',
              danger: true,
            });
            setConfirmResult(ok ? '已删除' : '已取消');
          }}
        >
          confirm danger
        </Button>
        <Button
          onClick={() =>
            notice.notification({ title: '新消息', content: '你有一条通知' })
          }
        >
          notification
        </Button>
      </Space>
      <Typography.Text>confirm 结果：{confirmResult}</Typography.Text>
    </Space>
  );
}

type DeviceMode = 'auto' | 'pc' | 'h5';

const PageScroll: FC<{ children: ReactNode }> = (props) => {
  const { isMobile } = useConfig();
  if (isMobile) {
    return props.children;
  }
  return <ScrollView style={{ height: '100%' }}>{props.children}</ScrollView>;
};

export function App() {
  const [language, setLanguage] = useState<I18nLanguage>('zh-CN');
  const [antdLocale, setAntdLocale] = useState<Locale>();
  const [device, setDevice] = useState<DeviceMode>('auto');
  const [dark, setDark] = useState(false);
  const isMobile = device === 'auto' ? undefined : device === 'h5';

  useEffect(() => {
    let cancelled = false;
    void loadAntdLocale(language).then((next) => {
      if (!cancelled) setAntdLocale(next);
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    const color = dark ? '#141414' : '#ffffff';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    document.body.style.background = color;
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark]);

  return (
    <ConfigProvider
      isMobile={isMobile}
      locale={antdLocale}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { colorInfo: '#1677ff' },
      }}
    >
      <AntdApp>
        <PageScroll>
          <Layout className="playground-layout">
            <Typography.Title level={3}>antd-ui playground</Typography.Title>
            <Typography.Paragraph type="secondary">
              基于 Ant Design 封装、可供 PC 和 H5 共享的组件与钩子。
            </Typography.Paragraph>
            <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
              <Space wrap>
                <Typography.Text>端</Typography.Text>
                <Segmented
                  value={device}
                  onChange={setDevice}
                  options={[
                    { value: 'auto', label: '自动' },
                    { value: 'pc', label: 'PC' },
                    { value: 'h5', label: 'H5' },
                  ]}
                />
                <Typography.Text>语言</Typography.Text>
                <AdaptiveSelect
                  showSearch
                  optionFilterProp="label"
                  value={language}
                  style={{ width: 240 }}
                  onChange={setLanguage}
                  options={languageOptions}
                  mobileDrawer={{ title: '选择语言' }}
                />
                <Typography.Text>暗色</Typography.Text>
                <Switch checked={dark} onChange={setDark} />
              </Space>
              <Collapse
                items={[
                  {
                    key: 'adaptive-select',
                    label: '下拉选择 · adaptive-select',
                    children: <AdaptiveSelectDemo />,
                  },
                  {
                    key: 'adaptive-date-picker',
                    label: '日期选择 · adaptive-date-picker',
                    children: (
                      <Space orientation="vertical" size="medium">
                        <AdaptiveDatePicker mobileDrawer={{ title: '选择日期' }} />
                        <AdaptiveDatePicker
                          showTime
                          mobileDrawer={{ title: '选择日期时间' }}
                        />
                        <AdaptiveDatePicker.RangePicker
                          mobileDrawer={{ title: '选择区间' }}
                        />
                        <AdaptiveDatePicker.MonthPicker
                          mobileDrawer={{ title: '选择月份' }}
                        />
                        <AdaptiveTimePicker mobileDrawer={{ title: '选择时间' }} />
                        <AdaptiveTimePicker.RangePicker
                          mobileDrawer={{ title: '选择时间区间' }}
                        />
                      </Space>
                    ),
                  },
                  {
                    key: 'use-notice',
                    label: '反馈提示 · use-notice',
                    children: <NoticeDemo />,
                  },
                  {
                    key: 'adaptive-tooltip',
                    label: '提示 · adaptive-tooltip',
                    children: <AdaptiveTooltipDemo />,
                  },
                  {
                    key: 'adaptive-drawer',
                    label: '抽屉 · adaptive-drawer',
                    children: <AdaptiveDrawerDemo />,
                  },
                  {
                    key: 'adaptive-modal',
                    label: '弹窗 · adaptive-modal',
                    children: <AdaptiveModalDemo />,
                  },
                  {
                    key: 'adaptive-tabs',
                    label: '标签页 · adaptive-tabs',
                    children: <AdaptiveTabsDemo />,
                  },
                  {
                    key: 'adaptive-table',
                    label: '表格 · adaptive-table',
                    children: <AdaptiveTableDemo />,
                  },
                  {
                    key: 'adaptive-pagination',
                    label: '分页 · adaptive-pagination',
                    children: <AdaptivePaginationDemo />,
                  },
                  {
                    key: 'crop-upload',
                    label: '裁剪上传 · crop-upload',
                    children: <CropUploadDemo />,
                  },
                  {
                    key: 'quantity-input',
                    label: '数量输入 · quantity-input',
                    children: <QuantityInputDemo />,
                  },
                  {
                    key: 'amount-input',
                    label: '金额输入 · amount-input',
                    children: <AmountInputDemo />,
                  },
                  {
                    key: 'verification-code',
                    label: '验证码 · verification-code',
                    children: <VerificationCodeDemo />,
                  },
                  {
                    key: 'copy',
                    label: '复制 · copy',
                    children: <CopyDemo />,
                  },
                  {
                    key: 'scrollview',
                    label: '滚动视图 · scrollview',
                    children: <ScrollViewDemo />,
                  },
                  {
                    key: 'tiptap',
                    label: '富文本 · tiptap',
                    children: <TiptapDemo />,
                  },
                ]}
              />
            </Space>
          </Layout>
        </PageScroll>
      </AntdApp>
    </ConfigProvider>
  );
}
