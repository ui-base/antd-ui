import { AdaptiveDatePicker, AdaptiveTimePicker } from '@antd-ui/adaptive-date-picker';
import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import {
  ConfigProvider,
  I18N_LANGUAGES,
  useConfig,
  type I18nLanguage,
} from '@antd-ui/config-provider';
import { CropUpload } from '@antd-ui/crop-upload';
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';
import { TiptapEditor } from '@antd-ui/tiptap';
import { TouchFeedback } from '@antd-ui/touch-feedback';
import { useNotice } from '@antd-ui/use-notice';
import {
  App as AntdApp,
  Button,
  ConfigProvider as AntdConfigProvider,
  Layout,
  Segmented,
  Space,
  Switch,
  Typography,
  theme,
} from 'antd';
import type { ConfigProviderProps } from 'antd';
import { useEffect, useState } from 'react';
import { loadAntdLocale } from './load-antd-locale.ts';

type Locale = NonNullable<ConfigProviderProps['locale']>;

const languageNames = new Intl.DisplayNames(['zh-CN'], { type: 'language' });

const languageOptions = I18N_LANGUAGES.map((code) => ({
  value: code,
  label: `${code} · ${languageNames.of(code) ?? code}`,
}));

const packages = [
  '@antd-ui/config-provider',
  '@antd-ui/touch-feedback',
  '@antd-ui/use-notice',
  '@antd-ui/adaptive-modal',
  '@antd-ui/adaptive-select',
  '@antd-ui/adaptive-drawer',
  '@antd-ui/adaptive-date-picker',
  '@antd-ui/adaptive-tooltip',
  '@antd-ui/crop-upload',
  '@antd-ui/crop-upload-form-item',
  '@antd-ui/tiptap',
] as const;

function NoticeDemo() {
  const notice = useNotice();
  const config = useConfig();
  const [confirmResult, setConfirmResult] = useState('尚未确认');

  return (
    <Space direction="vertical" size="middle">
      <Typography.Title level={4}>use-notice</Typography.Title>
      <Typography.Text type="secondary">
        当前端：{config.isMobile ? 'H5' : 'PC'}，语言：{config.language}
        。按钮文字默认走内置 i18n，也可在调用时传入。
      </Typography.Text>
      <Space wrap>
        <Button onClick={() => notice.toast('已保存')}>toast</Button>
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

  return (
    <AntdConfigProvider
      locale={antdLocale}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { colorInfo: '#1677ff' },
      }}
    >
      <ConfigProvider isMobile={isMobile}>
        <TouchFeedback>
          <AntdApp>
            <Layout className="playground-layout" style={{ padding: 24 }}>
              <Typography.Title level={3}>antd-ui playground</Typography.Title>
              <Typography.Paragraph type="secondary">
                基于 Ant Design 封装、可供 PC 和 H5 共享的组件与钩子。
              </Typography.Paragraph>
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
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
                    title="选择语言"
                  />
                  <Typography.Text>暗色</Typography.Text>
                  <Switch checked={dark} onChange={setDark} />
                </Space>
                <AdaptiveSelect
                  placeholder="选择水果"
                  style={{ width: 240 }}
                  title="选择水果"
                  options={[
                    { value: 'apple', label: '苹果' },
                    { value: 'banana', label: '香蕉' },
                    { value: 'orange', label: '橙子' },
                    { value: 'grape', label: '葡萄' },
                    { value: 'peach', label: '桃子' },
                  ]}
                />
                <AdaptiveDatePicker title="选择日期" />
                <AdaptiveDatePicker showTime title="选择日期时间" />
                <AdaptiveDatePicker.RangePicker title="选择区间" />
                <AdaptiveDatePicker.MonthPicker title="选择月份" />
                <AdaptiveTimePicker title="选择时间" />
                <AdaptiveTimePicker.RangePicker title="选择时间区间" />
                <ul>
                  {packages.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
                <NoticeDemo />
                <AdaptiveTooltip title="adaptive-tooltip">
                  <Typography.Text>adaptive-tooltip 占位</Typography.Text>
                </AdaptiveTooltip>
                <AdaptiveModal open title="adaptive-modal" />
                <CropUpload />
                <CropUploadFormItem name="cover" label="封面" />
                <TiptapEditor />
              </Space>
            </Layout>
          </AntdApp>
        </TouchFeedback>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}
