import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { cropImageFile } from '../src/crop-image.ts';
import { CropUpload } from '../src/index.ts';
import { zh } from '../src/i18n/locales/zh-cn.ts';

vi.mock('react-easy-crop', async () => {
  const React = await import('react');
  return {
    default: (props: {
      aspect?: number;
      onCropComplete?: (percent: unknown, pixels: unknown) => void;
    }) => {
      React.useEffect(() => {
        props.onCropComplete?.({}, { x: 0, y: 0, width: 20, height: 20 });
      }, []);
      return React.createElement('div', {
        'data-testid': 'cropper',
        'data-aspect': String(props.aspect ?? ''),
      });
    },
  };
});

vi.mock('../src/crop-image.ts', () => ({
  cropImageFile: vi.fn(
    async () => new File(['cropped'], 'cover.jpg', { type: 'image/jpeg' }),
  ),
}));

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile}>
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

function createImageFile(name = 'cover.png') {
  return new File(['image'], name, { type: 'image/png' });
}

beforeEach(() => {
  let blobId = 0;
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
    blobId += 1;
    return `blob:crop-upload-${blobId}`;
  });
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

describe('CropUpload', () => {
  test('可设置预览图片宽高', () => {
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          value="https://cdn.example/cover.jpg"
          previewWidth={160}
          previewHeight={90}
        />
      </Wrapper>,
    );

    const preview = screen.getByRole('img', { name: 'image' }).parentElement;
    const select = container.querySelector('.ant-upload-select') as HTMLElement;
    expect(preview).toHaveStyle({ width: '160px', height: '90px' });
    expect(select).toBeTruthy();
    expect(getComputedStyle(select).width).toBe('160px');
    expect(getComputedStyle(select).height).toBe('90px');
  });

  test('H5 也可设置预览图片宽高', () => {
    const { container } = render(
      <Wrapper isMobile>
        <CropUpload
          value="https://cdn.example/cover.jpg"
          previewWidth={160}
          previewHeight={90}
        />
      </Wrapper>,
    );

    const preview = screen.getByRole('img', { name: 'image' }).parentElement;
    const select = container.querySelector('.ant-upload-select') as HTMLElement;
    expect(preview).toHaveStyle({ width: '160px', height: '90px' });
    expect(getComputedStyle(select).width).toBe('160px');
    expect(getComputedStyle(select).height).toBe('90px');
  });

  test('button 布局使用字段预览宽高', () => {
    render(
      <Wrapper isMobile={false}>
        <CropUpload
          preset="button"
          value="https://cdn.example/cover.jpg"
          previewWidth={120}
          previewHeight={80}
        />
      </Wrapper>,
    );

    const preview = screen.getByRole('img', { name: 'image' }).parentElement;
    expect(preview).toHaveStyle({ width: '120px', height: '80px' });
  });

  test('默认 card 布局渲染上传入口', () => {
    const { container } = render(
      <Wrapper>
        <CropUpload />
      </Wrapper>,
    );
    expect(container.querySelector('input[type="file"]')).toBeTruthy();
    expect(screen.getByText('上传')).toBeInTheDocument();
  });

  test('卡片上传入口铺满整块选择区', () => {
    const { container } = render(
      <Wrapper>
        <CropUpload />
      </Wrapper>,
    );
    const select = container.querySelector('.ant-upload-select') as HTMLElement;
    const inner = select.querySelector(':scope > span') as HTMLElement;
    const trigger = container.querySelector(
      '.antd-ui-crop-upload-card-trigger',
    ) as HTMLElement;

    expect(getComputedStyle(inner).width).toBe('100%');
    expect(getComputedStyle(inner).height).toBe('100%');
    expect(getComputedStyle(trigger).width).toBe('100%');
    expect(getComputedStyle(trigger).height).toBe('100%');
  });

  test('默认允许 jpg jpeg png gif webp', () => {
    const { container } = render(
      <Wrapper>
        <CropUpload />
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toContain('.jpg');
    expect(input.accept).toContain('.jpeg');
    expect(input.accept).toContain('.png');
    expect(input.accept).toContain('.gif');
    expect(input.accept).toContain('.webp');
  });

  test('可设置图片格式', () => {
    const { container } = render(
      <Wrapper>
        <CropUpload formats={['png', 'webp']} />
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toContain('.png');
    expect(input.accept).toContain('.webp');
    expect(input.accept).not.toContain('.gif');
  });

  test('默认允许选择 gif', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload />
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, new File(['gif'], 'cover.gif', { type: 'image/gif' }));
    expect(await screen.findByText('裁剪图片')).toBeInTheDocument();
  });

  test('默认允许选择 webp', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload />
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, new File(['webp'], 'cover.webp', { type: 'image/webp' }));
    expect(await screen.findByText('裁剪图片')).toBeInTheDocument();
  });

  test('选择图片后打开裁剪弹窗，确认后写入地址', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          upload={async () => 'https://cdn.example/cover.jpg'}
          onChange={onChange}
        />
      </Wrapper>,
    );

    const input = container.querySelector('input[type="file"]');
    expect(input).toBeTruthy();
    await user.upload(input as HTMLInputElement, createImageFile());

    expect(await screen.findByText('裁剪图片')).toBeInTheDocument();
    expect(screen.getByTestId('cropper')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('https://cdn.example/cover.jpg');
    });
  });

  test('默认裁剪宽高比为 1', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload />
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, createImageFile());
    expect(await screen.findByTestId('cropper')).toHaveAttribute('data-aspect', '1');
  });

  test('可设置裁剪宽高比', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload aspect={16 / 9} />
      </Wrapper>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, createImageFile());
    expect(await screen.findByTestId('cropper')).toHaveAttribute(
      'data-aspect',
      String(16 / 9),
    );
  });

  test('原图超过体积仍可进入裁剪，裁剪后超出则不上传', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onError = vi.fn();
    vi.mocked(cropImageFile).mockResolvedValueOnce(
      new File([new Uint8Array(2048)], 'cover.jpg', { type: 'image/jpeg' }),
    );
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          maxFileSize={1024}
          upload={async () => 'https://cdn.example/cover.jpg'}
          onChange={onChange}
          onError={onError}
        />
      </Wrapper>,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(
      input,
      new File([new Uint8Array(4096)], 'big.png', { type: 'image/png' }),
    );
    expect(await screen.findByText('裁剪图片')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /确\s*定/ }));
    expect(await screen.findByText('图片体积不能超过 1 KB')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalled();
    expect(screen.getByText('裁剪图片')).toBeInTheDocument();
  });

  test('只允许一张时再次上传会覆盖原图', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    let count = 0;
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          upload={async () => {
            count += 1;
            return `https://cdn.example/${count}.jpg`;
          }}
          onChange={onChange}
        />
      </Wrapper>,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, createImageFile('one.png'));
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('https://cdn.example/1.jpg');
    });

    const nextInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(nextInput).toBeTruthy();
    await user.upload(nextInput, createImageFile('two.png'));
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith('https://cdn.example/2.jpg');
    });
    expect(container.querySelector('img[src="https://cdn.example/2.jpg"]')).toBeTruthy();
  });

  test('beforeCrop 返回 false 时不打开裁剪', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper>
        <CropUpload beforeCrop={() => false} />
      </Wrapper>,
    );

    await user.upload(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      createImageFile(),
    );
    expect(screen.queryByText('裁剪图片')).not.toBeInTheDocument();
  });

  test('H5 使用底部抽屉', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper isMobile>
        <CropUpload />
      </Wrapper>,
    );

    await user.upload(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      createImageFile(),
    );
    expect(await screen.findByRole('button', { name: '确定' })).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-select-overlay')).toBeTruthy();
  });

  test('多选时按顺序逐张裁剪', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    let count = 0;
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          maxCount={3}
          upload={async () => {
            count += 1;
            return `https://cdn.example/${count}.jpg`;
          }}
          onChange={onChange}
        />
      </Wrapper>,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.multiple).toBe(true);
    await user.upload(input, [createImageFile('one.png'), createImageFile('two.png')]);

    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith(['https://cdn.example/1.jpg']);
    });
    expect(await screen.findByText('裁剪图片')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /确\s*定/ })).toBeEnabled();
    });

    await user.click(screen.getByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith([
        'https://cdn.example/1.jpg',
        'https://cdn.example/2.jpg',
      ]);
    });
  });

  test('点击预览会打开 antd 图片预览', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile={false}>
        <CropUpload value="https://cdn.example/cover.jpg" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '预览' }));
    await waitFor(() => {
      expect(document.querySelector('.ant-image-preview img')).toHaveAttribute(
        'src',
        'https://cdn.example/cover.jpg',
      );
    });
  });

  test('张数小于等于 minCount 时不能删除', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          minCount={2}
          maxCount={4}
          value={['https://cdn.example/1.jpg', 'https://cdn.example/2.jpg']}
          onChange={onChange}
        />
      </Wrapper>,
    );

    expect(screen.queryByLabelText('删除')).not.toBeInTheDocument();

    rerender(
      <Wrapper isMobile={false}>
        <CropUpload
          minCount={2}
          maxCount={4}
          value={[
            'https://cdn.example/1.jpg',
            'https://cdn.example/2.jpg',
            'https://cdn.example/3.jpg',
          ]}
          onChange={onChange}
        />
      </Wrapper>,
    );

    const removes = screen.getAllByLabelText('删除');
    expect(removes).toHaveLength(3);
    await user.click(removes[0]!);
    expect(onChange).toHaveBeenCalledWith([
      'https://cdn.example/2.jpg',
      'https://cdn.example/3.jpg',
    ]);
  });

  test('H5 张数小于等于 minCount 时不显示删除按钮', () => {
    render(
      <Wrapper isMobile>
        <CropUpload
          minCount={2}
          maxCount={4}
          value={['https://cdn.example/1.jpg', 'https://cdn.example/2.jpg']}
        />
      </Wrapper>,
    );

    expect(screen.queryByLabelText('删除')).not.toBeInTheDocument();
  });

  test('可关闭预览和删除，两者都关时不渲染操作遮罩', () => {
    const { container } = render(
      <Wrapper isMobile={false}>
        <CropUpload
          value="https://cdn.example/cover.jpg"
          showPreview={false}
          showRemove={false}
        />
      </Wrapper>,
    );

    expect(screen.getByRole('img', { name: 'image' })).toHaveAttribute(
      'src',
      'https://cdn.example/cover.jpg',
    );
    expect(screen.queryByRole('button', { name: '预览' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('删除')).not.toBeInTheDocument();
    expect(container.querySelector('.antd-ui-crop-upload-field-preview-mask')).toBeNull();
  });

  test('H5 点击图片即可预览，删除在右上角垃圾桶按钮', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile>
        <CropUpload value="https://cdn.example/cover.jpg" onChange={onChange} />
      </Wrapper>,
    );

    expect(
      container.querySelector('.antd-ui-crop-upload-field-preview-mask'),
    ).toBeTruthy();
    const remove = screen.getByLabelText('删除');
    expect(remove).toBeInTheDocument();
    expect(remove.querySelector('svg')).toBeTruthy();
    expect(remove.querySelector('path')?.getAttribute('d')).toContain('M360 184h-8');

    await user.click(screen.getByRole('img', { name: 'image' }));
    await waitFor(() => {
      expect(document.querySelector('.ant-image-preview img')).toHaveAttribute(
        'src',
        'https://cdn.example/cover.jpg',
      );
    });
  });

  test('H5 点击右上角垃圾桶按钮会删除图片', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <CropUpload value="https://cdn.example/cover.jpg" onChange={onChange} />
      </Wrapper>,
    );

    await user.click(screen.getByLabelText('删除'));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  test('button 布局可关闭删除，点击预览仍打开 antd 图片预览', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile={false}>
        <CropUpload
          preset="button"
          value="https://cdn.example/cover.jpg"
          showRemove={false}
        />
      </Wrapper>,
    );

    expect(screen.queryByRole('button', { name: '删除' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '预览' }));
    await waitFor(() => {
      expect(document.querySelector('.ant-image-preview img')).toHaveAttribute(
        'src',
        'https://cdn.example/cover.jpg',
      );
    });
  });

  test('slot 布局可自定义组合预览和触发器', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper>
        <CropUpload
          upload={async () => 'https://cdn.example/cover.jpg'}
          onChange={onChange}
        >
          <CropUpload.Preview />
          <CropUpload.Trigger>
            <Button>选择封面</Button>
          </CropUpload.Trigger>
          <CropUpload.Remove>删除</CropUpload.Remove>
        </CropUpload>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '选择封面' })).toBeInTheDocument();
    const user = userEvent.setup();
    await user.upload(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      createImageFile(),
    );
    await user.click(await screen.findByRole('button', { name: /确\s*定/ }));
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('https://cdn.example/cover.jpg');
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
