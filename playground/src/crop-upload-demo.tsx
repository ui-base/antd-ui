import { CropUpload } from '@antd-ui/crop-upload';
import type { CropUploadProps, CropUploadValue } from '@antd-ui/crop-upload';
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';
import { Button, Divider, Form, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const SAMPLE =
  'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

/** 演示用：回填初始值后仍可上传、删除。已接 onChange 的场景继续走外部状态。 */
const DemoCropUpload: FC<CropUploadProps> = (props) => {
  const parentControlled = props.onChange != null;
  const [innerValue, setInnerValue] = useState<CropUploadValue | undefined>(props.value);

  return (
    <CropUpload
      {...props}
      value={parentControlled ? props.value : innerValue}
      onChange={(value) => {
        if (!parentControlled) {
          setInnerValue(value);
        }
        props.onChange?.(value);
      }}
    />
  );
};

/** 列出 crop-upload 与表单项的全部演示场景。 */
export const CropUploadDemo: FC = () => {
  const [cover, setCover] = useState<string>();
  const [kept, setKept] = useState<string[]>([SAMPLE, SAMPLE]);
  const [form] = Form.useForm();

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Typography.Title level={4}>crop-upload</Typography.Title>
        <Typography.Text type="secondary">
          未接上传接口时使用本地预览地址。默认卡片当前值：{cover ?? '空'}
        </Typography.Text>
      </div>

      <Typography.Title level={5}>内置布局</Typography.Title>
      <Scene title="默认卡片" desc="未传 preset 时使用 card。单张再次上传会覆盖原图。">
        <DemoCropUpload
          aspect={1}
          maxSize={400}
          value={cover}
          onChange={(value) => {
            setCover(typeof value === 'string' ? value : undefined);
          }}
        />
      </Scene>
      <Scene title="圆形头像" desc="preset=circle，cropShape=round。">
        <DemoCropUpload preset="circle" cropShape="round" />
      </Scene>
      <Scene title="圆形：cropShape 自动推断" desc="只传 cropShape=round，未传 preset。">
        <DemoCropUpload cropShape="round" />
      </Scene>
      <Scene title="拖拽上传" desc="preset=dragger，适合横幅或一次放入。">
        <DemoCropUpload preset="dragger" aspect={16 / 9} />
      </Scene>
      <Scene title="按钮布局" desc="preset=button，空态只显示选择图片。">
        <DemoCropUpload preset="button" />
      </Scene>
      <Scene
        title="按钮布局：已有图片"
        desc="有值后显示缩略图，可预览、删除或再次选择覆盖。"
      >
        <DemoCropUpload preset="button" value={SAMPLE} />
      </Scene>
      <Scene title="圆形：已有图片" desc="回填头像后可预览或删除。">
        <DemoCropUpload preset="circle" cropShape="round" value={SAMPLE} />
      </Scene>
      <Scene title="拖拽：已有图片" desc="已上传图在拖拽区上方，单张仍可再次拖入覆盖。">
        <DemoCropUpload preset="dragger" aspect={16 / 9} value={SAMPLE} />
      </Scene>

      <Divider style={{ margin: 0 }} />
      <Typography.Title level={5}>张数与选择方式</Typography.Title>
      <Scene title="多图卡片：一次多选" desc="maxCount=4，默认可一次选多张后逐张裁剪。">
        <DemoCropUpload maxCount={4} />
      </Scene>
      <Scene
        title="多图卡片：逐张添加"
        desc="maxCount=3 且 multiple=false，每次只选一张。"
      >
        <DemoCropUpload maxCount={3} multiple={false} />
      </Scene>
      <Scene title="多图圆形" desc="圆形布局下继续追加，满 3 张后隐藏入口。">
        <DemoCropUpload preset="circle" cropShape="round" maxCount={3} />
      </Scene>
      <Scene title="多图拖拽" desc="拖拽区上方展示已选图片。">
        <DemoCropUpload preset="dragger" maxCount={3} aspect={16 / 9} />
      </Scene>
      <Scene title="多图按钮" desc="按钮布局下多张缩略图与选择入口并排。">
        <DemoCropUpload preset="button" maxCount={3} />
      </Scene>
      <Scene title="多图回填" desc="初始值为地址列表。">
        <DemoCropUpload maxCount={4} value={[SAMPLE, SAMPLE]} />
      </Scene>
      <Scene
        title="最少保留"
        desc="minCount=2、maxCount=4。回填 2 张时不能删除，再加一张后才可删到 2 张。"
      >
        <DemoCropUpload
          minCount={2}
          maxCount={4}
          value={kept}
          onChange={(value) => {
            setKept(Array.isArray(value) ? value : value ? [value] : []);
          }}
        />
      </Scene>

      <Divider style={{ margin: 0 }} />
      <Typography.Title level={5}>预览、删除与尺寸</Typography.Title>
      <Scene title="自定义预览宽高" desc="previewWidth=160，previewHeight=90。">
        <DemoCropUpload value={SAMPLE} previewWidth={160} previewHeight={90} />
      </Scene>
      <Scene title="只开预览" desc="showRemove=false，可预览但不能删除。">
        <DemoCropUpload value={SAMPLE} showRemove={false} />
      </Scene>
      <Scene title="只开删除" desc="showPreview=false，可删除但不能预览。">
        <DemoCropUpload value={SAMPLE} showPreview={false} />
      </Scene>
      <Scene title="预览和删除都关" desc="仅展示图片，不出现遮罩。">
        <DemoCropUpload value={SAMPLE} showPreview={false} showRemove={false} />
      </Scene>
      <Scene title="按钮布局：只开预览" desc="button 布局关闭删除。">
        <DemoCropUpload preset="button" value={SAMPLE} showRemove={false} />
      </Scene>
      <Scene title="圆形：自定义尺寸" desc="圆形预览也可以改宽高。">
        <DemoCropUpload
          preset="circle"
          cropShape="round"
          value={SAMPLE}
          previewWidth={80}
          previewHeight={80}
        />
      </Scene>

      <Divider style={{ margin: 0 }} />
      <Typography.Title level={5}>格式、体积与裁剪</Typography.Title>
      <Scene title="限制格式" desc="formats=['png','webp']，其它格式不会进入裁剪。">
        <DemoCropUpload formats={['png', 'webp']} />
      </Scene>
      <Scene title="默认格式" desc="未传 formats 时允许 jpg / jpeg / png / gif / webp。">
        <DemoCropUpload />
      </Scene>
      <Scene
        title="裁剪后体积限制"
        desc="maxFileSize=20KB。原图更大仍可裁剪，裁完超限会提示并留在弹窗。"
      >
        <DemoCropUpload maxFileSize={20 * 1024} />
      </Scene>
      <Scene title="横幅比例" desc="aspect=16/9，卡片预览配合自定义宽高。">
        <DemoCropUpload aspect={16 / 9} previewWidth={240} previewHeight={135} />
      </Scene>
      <Scene title="关闭缩放条" desc="zoomSlider=false，仍可拖动裁剪框。">
        <DemoCropUpload zoomSlider={false} />
      </Scene>
      <Scene title="禁用" desc="disabled 后不能选择、预览操作或删除。">
        <DemoCropUpload value={SAMPLE} disabled />
      </Scene>

      <Divider style={{ margin: 0 }} />
      <Typography.Title level={5}>自定义 slot</Typography.Title>
      <Scene title="头像行" desc="Preview + Trigger + Remove 自行排版。">
        <DemoCropUpload>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CropUpload.Preview size={56} shape="round" />
            <CropUpload.Trigger>
              <Button>上传头像</Button>
            </CropUpload.Trigger>
            <CropUpload.Remove>删除</CropUpload.Remove>
          </div>
        </DemoCropUpload>
      </Scene>
      <Scene title="slot：卡片入口" desc="Trigger variant=card，自定义 children。">
        <DemoCropUpload>
          <CropUpload.Preview />
          <CropUpload.Trigger variant="card" />
          <CropUpload.Remove />
        </DemoCropUpload>
      </Scene>
      <Scene title="slot：多图" desc="多张时 Preview 不传 index 会渲染全部预览。">
        <DemoCropUpload maxCount={3}>
          <div
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}
          >
            <CropUpload.Preview size={64} />
            <CropUpload.Trigger>
              <Button>添加图片</Button>
            </CropUpload.Trigger>
          </div>
        </DemoCropUpload>
      </Scene>

      <Divider style={{ margin: 0 }} />
      <Typography.Title level={5}>表单项</Typography.Title>
      <Form
        form={form}
        layout="vertical"
        style={{ maxWidth: 420 }}
        initialValues={{
          readonlyCover: SAMPLE,
          filledAvatar: SAMPLE,
        }}
        onFinish={(values) => {
          console.log(values);
        }}
      >
        <CropUploadFormItem
          formItem={{ name: 'cover', label: '默认卡片' }}
          cropUpload={{ minCount: 1, maxSize: 400 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'avatar', label: '头像' }}
          cropUpload={{ aspect: 1, cropShape: 'round', maxSize: 400 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'filledAvatar', label: '头像回填' }}
          cropUpload={{ cropShape: 'round', maxSize: 400 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'banner', label: '拖拽横幅' }}
          cropUpload={{ preset: 'dragger', aspect: 16 / 9 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'logo', label: 'Logo' }}
          cropUpload={{ preset: 'button', maxSize: 400 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'gallery', label: '图集' }}
          cropUpload={{ minCount: 2, maxCount: 4, maxSize: 400 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'shots', label: '逐张添加' }}
          cropUpload={{ minCount: 1, maxCount: 3, multiple: false, maxSize: 400 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'previewOnly', label: '只开预览', initialValue: SAMPLE }}
          cropUpload={{ showRemove: false }}
        />
        <CropUploadFormItem
          formItem={{ name: 'removeOnly', label: '只开删除', initialValue: SAMPLE }}
          cropUpload={{ showPreview: false }}
        />
        <CropUploadFormItem
          formItem={{ name: 'readonlyCover', label: '仅展示' }}
          cropUpload={{ showPreview: false, showRemove: false }}
        />
        <CropUploadFormItem
          formItem={{ name: 'sizedCover', label: '自定义宽高', initialValue: SAMPLE }}
          cropUpload={{ previewWidth: 160, previewHeight: 90 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'pngOnly', label: '仅 png / webp' }}
          cropUpload={{ formats: ['png', 'webp'] }}
        />
        <CropUploadFormItem
          formItem={{ name: 'smallFile', label: '体积限制 20KB' }}
          cropUpload={{ maxFileSize: 20 * 1024 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'disabledCover', label: '禁用', initialValue: SAMPLE }}
          cropUpload={{ disabled: true }}
        />
        <CropUploadFormItem
          formItem={{ name: 'slot', label: '自定义 slot' }}
          cropUpload={{
            maxSize: 400,
            children: (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <CropUpload.Preview size={64} />
                <CropUpload.Trigger>
                  <Button>选择图片</Button>
                </CropUpload.Trigger>
                <CropUpload.Remove>删除</CropUpload.Remove>
              </div>
            ),
          }}
        />
        <CropUploadFormItem
          formItem={{ name: 'plainCover', label: '无标签封面', hideLabel: true }}
          cropUpload={{ minCount: 1 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'hiddenCover', label: '隐藏封面', hidden: true }}
          cropUpload={{ minCount: 1 }}
        />
        <Button htmlType="submit">提交</Button>
      </Form>
    </Space>
  );
};
