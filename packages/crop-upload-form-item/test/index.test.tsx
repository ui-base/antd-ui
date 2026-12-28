import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { CropUpload } from '@antd-ui/crop-upload';
import { CropUploadFormItem } from '../src/index.ts';
import { zh } from '../src/i18n/locales/zh-cn.ts';

vi.mock('react-easy-crop', async () => {
  const React = await import('react');
  return {
    default: (props: {
      onCropComplete?: (percent: unknown, pixels: unknown) => void;
    }) => {
      React.useEffect(() => {
        props.onCropComplete?.({}, { x: 0, y: 0, width: 20, height: 20 });
      }, []);
      return React.createElement('div', { 'data-testid': 'cropper' });
    },
  };
});

vi.mock('../../crop-upload/src/crop-image.ts', () => ({
  cropImageFile: vi.fn(
    async () => new File(['cropped'], 'cover.jpg', { type: 'image/jpeg' }),
  ),
}));

function Wrapper(props: { children: ReactNode }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={false}>
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

beforeEach(() => {
  let blobId = 0;
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
    blobId += 1;
    return `blob:crop-upload-${blobId}`;
  });
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

async function cropOnce(container: HTMLElement) {
  const user = userEvent.setup();
  await user.upload(
    container.querySelector('input[type="file"]') as HTMLInputElement,
    new File(['image'], 'cover.png', { type: 'image/png' }),
  );
  await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
  return user;
}

describe('CropUploadFormItem', () => {
  test('默认 card 布局渲染表单标签和上传入口', () => {
    const { container } = render(
      <Wrapper>
        <Form>
          <CropUploadFormItem formItem={{ name: 'cover', label: '封面' }} />
        </Form>
      </Wrapper>,
    );

    expect(screen.getByText('封面')).toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).toBeTruthy();
    expect(screen.getByText('上传')).toBeInTheDocument();
  });

  test('maxFileSize 会交给 CropUpload，原图超限仍可裁剪', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper>
        <Form>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面' }}
            cropUpload={{ maxFileSize: 1024 }}
          />
        </Form>
      </Wrapper>,
    );
    await user.upload(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      new File([new Uint8Array(4096)], 'big.png', { type: 'image/png' }),
    );
    expect(await screen.findByText('裁剪图片')).toBeInTheDocument();
  });

  test('formats 会交给 CropUpload', () => {
    const { container } = render(
      <Wrapper>
        <Form>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面' }}
            cropUpload={{ formats: ['png'] }}
          />
        </Form>
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toContain('.png');
    expect(input.accept).not.toContain('.gif');
  });

  test('裁剪上传后写入表单值', async () => {
    const onFinish = vi.fn();
    const { container } = render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面' }}
            cropUpload={{ upload: async () => 'https://cdn.example/cover.jpg' }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    const user = await cropOnce(container);
    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'image' })).toHaveAttribute(
        'src',
        'https://cdn.example/cover.jpg',
      );
    });
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({
        cover: 'https://cdn.example/cover.jpg',
      });
    });
  });

  test('slot 布局可自定义组合预览和触发器', async () => {
    const onFinish = vi.fn();
    const { container } = render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面' }}
            cropUpload={{
              upload: async () => 'https://cdn.example/cover.jpg',
              children: (
                <>
                  <CropUpload.Preview />
                  <CropUpload.Trigger>
                    <Button>选择封面</Button>
                  </CropUpload.Trigger>
                  <CropUpload.Remove>删除</CropUpload.Remove>
                </>
              ),
            }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '选择封面' })).toBeInTheDocument();
    const user = await cropOnce(container);
    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'image' })).toHaveAttribute(
        'src',
        'https://cdn.example/cover.jpg',
      );
    });
    expect(screen.getByRole('button', { name: '删除' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({
        cover: 'https://cdn.example/cover.jpg',
      });
    });
  });

  test('button 布局裁剪后显示预览', async () => {
    const { container } = render(
      <Wrapper>
        <Form>
          <CropUploadFormItem
            formItem={{ name: 'avatar', label: '头像' }}
            cropUpload={{
              preset: 'button',
              upload: async () => 'https://cdn.example/avatar.jpg',
            }}
          />
        </Form>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '选择图片' })).toBeInTheDocument();
    await cropOnce(container);
    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'image' })).toHaveAttribute(
        'src',
        'https://cdn.example/avatar.jpg',
      );
    });
  });

  test('maxCount 大于 1 时逐张裁剪并写入地址列表', async () => {
    const onFinish = vi.fn();
    let count = 0;
    const { container } = render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <CropUploadFormItem
            formItem={{ name: 'gallery', label: '图集' }}
            cropUpload={{
              maxCount: 3,
              upload: async () => {
                count += 1;
                return `https://cdn.example/${count}.jpg`;
              },
            }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    const user = userEvent.setup();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.multiple).toBe(true);
    await user.upload(input, [
      new File(['image'], 'one.png', { type: 'image/png' }),
      new File(['image'], 'two.png', { type: 'image/png' }),
    ]);
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'image' })).toHaveAttribute(
        'src',
        'https://cdn.example/1.jpg',
      );
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /确\s*定/ })).toBeEnabled();
    });
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(screen.getAllByRole('img', { name: 'image' })).toHaveLength(2);
    });
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({
        gallery: ['https://cdn.example/1.jpg', 'https://cdn.example/2.jpg'],
      });
    });
  });

  test('一张一张追加时仍写入地址列表', async () => {
    const onFinish = vi.fn();
    let count = 0;
    const { container } = render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <CropUploadFormItem
            formItem={{ name: 'gallery', label: '图集' }}
            cropUpload={{
              minCount: 2,
              maxCount: 3,
              multiple: false,
              upload: async () => {
                count += 1;
                return `https://cdn.example/${count}.jpg`;
              },
            }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    const user = userEvent.setup();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.multiple).toBe(false);

    await user.upload(input, new File(['image'], 'one.png', { type: 'image/png' }));
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'image' })).toHaveAttribute(
        'src',
        'https://cdn.example/1.jpg',
      );
    });

    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    expect(await screen.findByText('至少上传 2 张图片')).toBeInTheDocument();

    const nextInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(nextInput, new File(['image'], 'two.png', { type: 'image/png' }));
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(screen.getAllByRole('img', { name: 'image' })).toHaveLength(2);
    });
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({
        gallery: ['https://cdn.example/1.jpg', 'https://cdn.example/2.jpg'],
      });
    });
    expect(screen.queryByLabelText('删除')).not.toBeInTheDocument();
  });

  test('提交时由 Form.Item 在底部提示请上传 label', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <Form>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面' }}
            cropUpload={{ minCount: 1 }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    const error = await screen.findByText('请上传封面');
    expect(error.closest('.ant-form-item-explain-error')).toBeTruthy();
  });

  test('rules.required 未写 message 时使用请上传 label', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <Form>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面', rules: [{ required: true }] }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    const error = await screen.findByText('请上传封面');
    expect(error.closest('.ant-form-item-explain-error')).toBeTruthy();
  });

  test('hideLabel 时不渲染 label 行，错误仍用 label', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper>
        <Form>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面', hideLabel: true }}
            cropUpload={{ minCount: 1 }}
          />
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    expect(screen.queryByText('封面')).not.toBeInTheDocument();
    expect(container.querySelector('.ant-form-item-label')).toBeNull();
    expect(container.querySelector('input[type="file"]')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    const error = await screen.findByText('请上传封面');
    expect(error.closest('.ant-form-item-explain-error')).toBeTruthy();
    expect(screen.queryByText('请上传cover')).not.toBeInTheDocument();
  });

  test('hidden 时仍由 Form.Item 校验，失败信息为请上传 label', async () => {
    let caught: { errorFields?: Array<{ errors: string[] }> } | undefined;

    function HiddenValidateDemo() {
      const [form] = Form.useForm();
      return (
        <Form form={form}>
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面', hidden: true }}
            cropUpload={{ minCount: 1 }}
          />
          <Button
            onClick={() => {
              void form.validateFields().catch((error: typeof caught) => {
                caught = error;
              });
            }}
          >
            校验
          </Button>
        </Form>
      );
    }

    render(
      <Wrapper>
        <HiddenValidateDemo />
      </Wrapper>,
    );

    expect(screen.getByText('封面')).not.toBeVisible();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /校\s*验/ }));
    await waitFor(() => {
      expect(caught?.errorFields?.[0]?.errors).toEqual(['请上传封面']);
    });
  });
});

describe('i18n', () => {
  test('语言包键与母本一致', () => {
    const modules = import.meta.glob('../src/i18n/locales/*.ts', { eager: true });
    const expectedKeys = Object.keys(zh).sort();

    for (const [path, mod] of Object.entries(modules)) {
      const pack = path.endsWith('zh-cn.ts')
        ? (mod as { zh: typeof zh }).zh
        : path.endsWith('en-us.ts')
          ? (mod as { en: typeof zh }).en
          : (mod as { default: typeof zh }).default;
      expect(Object.keys(pack).sort(), path).toEqual(expectedKeys);
    }
  });
});
