import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { useTranslate } from '@antd-ui/config-provider';
import {
  AlignCenterOutlined,
  AlignLeftOutlined,
  AlignRightOutlined,
  BgColorsOutlined,
  BoldOutlined,
  CheckSquareOutlined,
  ColumnWidthOutlined,
  DeleteOutlined,
  FontColorsOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  InsertRowAboveOutlined,
  InsertRowBelowOutlined,
  InsertRowLeftOutlined,
  InsertRowRightOutlined,
  ItalicOutlined,
  LinkOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  MergeCellsOutlined,
  MoreOutlined,
  OrderedListOutlined,
  PictureOutlined,
  RedoOutlined,
  SplitCellsOutlined,
  StrikethroughOutlined,
  SwapOutlined,
  TableOutlined,
  UnderlineOutlined,
  UndoOutlined,
  UnorderedListOutlined,
  UploadOutlined,
  YoutubeOutlined,
} from '@ant-design/icons';
import { useEditorState } from '@tiptap/react';
import { Button, Divider, Dropdown, Space } from 'antd';
import type { MenuProps } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';
import {
  decreaseEditorIndent,
  increaseEditorIndent,
} from '../extensions/indent-extension';
import { i18n } from '../i18n/index';
import type { TiptapToolbarItem, TiptapToolbarProps } from '../types';
import { mergeClassName } from '../utils';
import {
  BlockquoteIcon,
  ClearFormatIcon,
  CodeBlockIcon,
  HorizontalRuleIcon,
  InlineCodeIcon,
} from './icons';
import { readToolbarSnapshot, setContentAlign } from './toolbar-state';

type ButtonKind = {
  active?: boolean;
  disabled?: boolean;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  mobile: boolean;
};

const ToolbarButton: FC<ButtonKind> = (props) => {
  return (
    <AdaptiveTooltip title={props.label} mobile="longpress">
      {/* 禁用按钮不派发指针事件，外包一层才能在 H5 长按出提示。 */}
      <span>
        <Button
          type={props.active ? 'primary' : 'default'}
          size={props.mobile ? undefined : 'small'}
          icon={props.icon}
          disabled={props.disabled}
          aria-label={props.label}
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          onClick={props.onClick}
        >
          {props.icon ? null : props.label}
        </Button>
      </span>
    </AdaptiveTooltip>
  );
};

const ColorPanel: FC<{
  colors: readonly string[];
  value: string;
  disabled: boolean;
  customLabel: string;
  clearLabel: string;
  canClear: boolean;
  onPick: (color: string) => void;
  onClear: () => void;
}> = (props) => {
  return (
    <div>
      <div className="antd-ui-tiptap-color-grid">
        {props.colors.map((color) => (
          <button
            key={color}
            type="button"
            className="antd-ui-tiptap-color-swatch"
            style={{ backgroundColor: color }}
            title={color}
            disabled={props.disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => props.onPick(color)}
          />
        ))}
      </div>
      <Space wrap>
        <label>
          <span>{props.customLabel}</span>
          <input
            type="color"
            value={props.value.startsWith('#') ? props.value : '#000000'}
            disabled={props.disabled}
            onChange={(event) => props.onPick(event.target.value)}
          />
        </label>
        <Button size="small" disabled={!props.canClear} onClick={props.onClear}>
          {props.clearLabel}
        </Button>
      </Space>
    </div>
  );
};

/** 编辑器工具栏。PC 展示完整分组；H5 主栏保留常用项，其余进入底部「更多」。 */
export const TiptapToolbar: FC<TiptapToolbarProps> = (props) => {
  const translate = useTranslate(i18n);
  const editor = props.editor;
  const snapshot = useEditorState({
    editor,
    selector: ({ editor: current }) => readToolbarSnapshot(current),
  });
  const [moreOpen, setMoreOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState<'text' | 'highlight' | null>(null);
  const [tableOpen, setTableOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const off = props.disabled || !snapshot.isEditable;

  const renderSelect = (
    label: string,
    value: string,
    options: TiptapToolbarProps['headingOptions'],
    disabled: boolean,
    onChange: (value: string) => void,
    className?: string,
  ) => (
    <AdaptiveSelect
      size={props.mobile ? undefined : 'small'}
      disabled={disabled}
      className={className}
      aria-label={label}
      mobileDrawer={{ title: label }}
      value={value}
      options={options}
      popupMatchSelectWidth={false}
      onChange={(next) => onChange(String(next ?? ''))}
    />
  );

  const tableMenuItems: MenuProps['items'] = [
    {
      key: 'addRowBefore',
      label: translate('addRowBefore'),
      icon: <InsertRowAboveOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canAddRowBefore,
      onClick: () => editor.chain().focus().addRowBefore().run(),
    },
    {
      key: 'addRowAfter',
      label: translate('addRowAfter'),
      icon: <InsertRowBelowOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canAddRowAfter,
      onClick: () => editor.chain().focus().addRowAfter().run(),
    },
    {
      key: 'addColumnBefore',
      label: translate('addColumnBefore'),
      icon: <InsertRowLeftOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canAddColumnBefore,
      onClick: () => editor.chain().focus().addColumnBefore().run(),
    },
    {
      key: 'addColumnAfter',
      label: translate('addColumnAfter'),
      icon: <InsertRowRightOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canAddColumnAfter,
      onClick: () => editor.chain().focus().addColumnAfter().run(),
    },
    { type: 'divider' },
    {
      key: 'deleteRow',
      label: translate('deleteRow'),
      icon: <DeleteOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canDeleteRow,
      onClick: () => editor.chain().focus().deleteRow().run(),
    },
    {
      key: 'deleteColumn',
      label: translate('deleteColumn'),
      icon: <DeleteOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canDeleteColumn,
      onClick: () => editor.chain().focus().deleteColumn().run(),
    },
    {
      key: 'mergeCells',
      label: translate('mergeCells'),
      icon: <MergeCellsOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canMergeCells,
      onClick: () => editor.chain().focus().mergeCells().run(),
    },
    {
      key: 'splitCell',
      label: translate('splitCell'),
      icon: <SplitCellsOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canSplitCell,
      onClick: () => editor.chain().focus().splitCell().run(),
    },
    {
      key: 'toggleHeaderRow',
      label: translate('toggleHeaderRow'),
      icon: <SwapOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canToggleHeaderRow,
      onClick: () => editor.chain().focus().toggleHeaderRow().run(),
    },
    {
      key: 'toggleHeaderColumn',
      label: translate('toggleHeaderColumn'),
      icon: <ColumnWidthOutlined />,
      disabled: off || !snapshot.inTable || !snapshot.canToggleHeaderColumn,
      onClick: () => editor.chain().focus().toggleHeaderColumn().run(),
    },
    { type: 'divider' },
    {
      key: 'deleteTable',
      label: translate('deleteTable'),
      icon: <DeleteOutlined />,
      danger: true,
      disabled: off || !snapshot.inTable || !snapshot.canDeleteTable,
      onClick: () => editor.chain().focus().deleteTable().run(),
    },
  ];

  const renderItem = (item: TiptapToolbarItem, index: number): ReactNode => {
    if (item === 'divider') {
      return (
        <Divider
          key={`divider-${index}`}
          orientation="vertical"
          className="antd-ui-tiptap-toolbar-divider"
        />
      );
    }

    const btn = (
      active: boolean,
      disabled: boolean,
      label: string,
      icon: ReactNode,
      onClick: () => void,
    ) => (
      <span key={item}>
        <ToolbarButton
          mobile={props.mobile}
          active={active}
          disabled={disabled}
          label={label}
          icon={icon}
          onClick={onClick}
        />
      </span>
    );

    switch (item) {
      case 'undo':
        return btn(
          false,
          off || !snapshot.canUndo,
          translate('undo'),
          <UndoOutlined />,
          () => editor.chain().focus().undo().run(),
        );
      case 'redo':
        return btn(
          false,
          off || !snapshot.canRedo,
          translate('redo'),
          <RedoOutlined />,
          () => editor.chain().focus().redo().run(),
        );
      case 'clearFormat':
        return btn(
          false,
          off || !snapshot.canClearFormat,
          translate('clearFormat'),
          <ClearFormatIcon />,
          () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
        );
      case 'bold':
        return btn(
          snapshot.bold,
          off || !snapshot.canToggleBold,
          translate('bold'),
          <BoldOutlined />,
          () => editor.chain().focus().toggleBold().run(),
        );
      case 'italic':
        return btn(
          snapshot.italic,
          off || !snapshot.canToggleItalic,
          translate('italic'),
          <ItalicOutlined />,
          () => editor.chain().focus().toggleItalic().run(),
        );
      case 'strike':
        return btn(
          snapshot.strike,
          off || !snapshot.canToggleStrike,
          translate('strike'),
          <StrikethroughOutlined />,
          () => editor.chain().focus().toggleStrike().run(),
        );
      case 'underline':
        return btn(
          snapshot.underline,
          off || !snapshot.canToggleUnderline,
          translate('underline'),
          <UnderlineOutlined />,
          () => editor.chain().focus().toggleUnderline().run(),
        );
      case 'inlineCode':
        return btn(
          snapshot.code,
          off || !snapshot.canToggleInlineCode,
          translate('inlineCode'),
          <InlineCodeIcon />,
          () => editor.chain().focus().toggleCode().run(),
        );
      case 'codeBlock':
        return btn(
          snapshot.codeBlock,
          off || !snapshot.canToggleCodeBlock,
          translate('codeBlock'),
          <CodeBlockIcon />,
          () => editor.chain().focus().toggleCodeBlock().run(),
        );
      case 'blockquote':
        return btn(
          snapshot.blockquote,
          off || !snapshot.canToggleBlockquote,
          translate('blockquote'),
          <BlockquoteIcon />,
          () => editor.chain().focus().toggleBlockquote().run(),
        );
      case 'superscript':
        return btn(
          snapshot.superscript,
          off || !snapshot.canToggleSuperscript,
          translate('superscript'),
          <span>X²</span>,
          () => editor.chain().focus().toggleSuperscript().run(),
        );
      case 'subscript':
        return btn(
          snapshot.subscript,
          off || !snapshot.canToggleSubscript,
          translate('subscript'),
          <span>X₂</span>,
          () => editor.chain().focus().toggleSubscript().run(),
        );
      case 'textColor':
        return (
          <ToolbarButton
            key={item}
            mobile={props.mobile}
            active={!!snapshot.textColor}
            disabled={off || (!snapshot.canSetTextColor && !snapshot.canUnsetTextColor)}
            label={translate('textColor')}
            icon={<FontColorsOutlined />}
            onClick={() => setColorOpen('text')}
          />
        );
      case 'highlight':
        return (
          <ToolbarButton
            key={item}
            mobile={props.mobile}
            active={snapshot.highlight}
            disabled={off || (!snapshot.canSetHighlight && !snapshot.canUnsetHighlight)}
            label={translate('highlight')}
            icon={<BgColorsOutlined />}
            onClick={() => setColorOpen('highlight')}
          />
        );
      case 'heading':
        return (
          <span key={item}>
            {renderSelect(
              translate('heading'),
              snapshot.headingLevel ? String(snapshot.headingLevel) : '',
              props.headingOptions,
              off || !snapshot.canSetHeading,
              (value) => {
                if (!value) editor.chain().focus().setParagraph().run();
                else
                  editor
                    .chain()
                    .focus()
                    .setHeading({ level: Number(value) as 1 | 2 | 3 | 4 | 5 | 6 })
                    .run();
              },
              'antd-ui-tiptap-select antd-ui-tiptap-select-heading',
            )}
          </span>
        );
      case 'fontFamily':
        return (
          <span key={item}>
            {renderSelect(
              translate('fontFamily'),
              props.fontFamilyOptions.some(
                (option) => option.value === snapshot.fontFamily,
              )
                ? snapshot.fontFamily
                : snapshot.fontFamily
                  ? snapshot.fontFamily
                  : '',
              props.fontFamilyOptions,
              off || (!snapshot.canSetFontFamily && !snapshot.canUnsetFontFamily),
              (value) => {
                if (!value) editor.chain().focus().unsetFontFamily().run();
                else editor.chain().focus().setFontFamily(value).run();
              },
              'antd-ui-tiptap-select',
            )}
          </span>
        );
      case 'fontSize':
        return (
          <span key={item}>
            {renderSelect(
              translate('fontSize'),
              snapshot.fontSize || '',
              props.fontSizeOptions,
              off || (!snapshot.canSetFontSize && !snapshot.canUnsetFontSize),
              (value) =>
                value
                  ? editor.chain().focus().setFontSize(value).run()
                  : editor.chain().focus().unsetFontSize().run(),
              'antd-ui-tiptap-select',
            )}
          </span>
        );
      case 'lineHeight':
        return (
          <span key={item}>
            {renderSelect(
              translate('lineHeight'),
              props.lineHeightOptions.some(
                (option) => option.value === snapshot.lineHeight,
              )
                ? snapshot.lineHeight
                : '',
              props.lineHeightOptions,
              off || (!snapshot.canSetLineHeight && !snapshot.canUnsetLineHeight),
              (value) =>
                value
                  ? editor.chain().focus().setLineHeight(value).run()
                  : editor.chain().focus().unsetLineHeight().run(),
              'antd-ui-tiptap-select',
            )}
          </span>
        );
      case 'alignLeft':
        return btn(
          snapshot.alignLeft,
          off || !snapshot.canAlignLeft,
          translate('alignLeft'),
          <AlignLeftOutlined />,
          () => setContentAlign(editor, 'left'),
        );
      case 'alignCenter':
        return btn(
          snapshot.alignCenter,
          off || !snapshot.canAlignCenter,
          translate('alignCenter'),
          <AlignCenterOutlined />,
          () => setContentAlign(editor, 'center'),
        );
      case 'alignRight':
        return btn(
          snapshot.alignRight,
          off || !snapshot.canAlignRight,
          translate('alignRight'),
          <AlignRightOutlined />,
          () => setContentAlign(editor, 'right'),
        );
      case 'alignJustify':
        return btn(
          snapshot.alignJustify,
          off || !snapshot.canAlignJustify,
          translate('alignJustify'),
          <MenuOutlined />,
          () => setContentAlign(editor, 'justify'),
        );
      case 'bulletList':
        return btn(
          snapshot.bulletList,
          off || !snapshot.canToggleBulletList,
          translate('bulletList'),
          <UnorderedListOutlined />,
          () => editor.chain().focus().toggleBulletList().run(),
        );
      case 'orderedList':
        return btn(
          snapshot.orderedList,
          off || !snapshot.canToggleOrderedList,
          translate('orderedList'),
          <OrderedListOutlined />,
          () => editor.chain().focus().toggleOrderedList().run(),
        );
      case 'taskList':
        return btn(
          snapshot.taskList,
          off || !snapshot.canToggleTaskList,
          translate('taskList'),
          <CheckSquareOutlined />,
          () => editor.chain().focus().toggleTaskList().run(),
        );
      case 'indentIncrease':
        return btn(
          false,
          off || !snapshot.canIndentIncrease,
          translate('indentIncrease'),
          <MenuUnfoldOutlined />,
          () => {
            increaseEditorIndent(editor);
          },
        );
      case 'indentDecrease':
        return btn(
          false,
          off || !snapshot.canIndentDecrease,
          translate('indentDecrease'),
          <MenuFoldOutlined />,
          () => {
            decreaseEditorIndent(editor);
          },
        );
      case 'horizontalRule':
        return btn(
          false,
          off || !snapshot.canSetHorizontalRule,
          translate('horizontalRule'),
          <HorizontalRuleIcon />,
          () => editor.chain().focus().setHorizontalRule().run(),
        );
      case 'link':
        return btn(
          snapshot.link,
          off || !snapshot.canEditLink,
          translate('link'),
          <LinkOutlined />,
          props.onEditLink,
        );
      case 'image':
        if (props.mobile) {
          return btn(
            false,
            off || !snapshot.canInsertImage,
            translate('insertImage'),
            <PictureOutlined />,
            () => setImageOpen(true),
          );
        }
        return (
          <Dropdown
            key={item}
            trigger={['click']}
            disabled={off || !snapshot.canInsertImage}
            menu={{
              items: [
                {
                  key: 'upload',
                  label: translate('uploadLocal'),
                  icon: <UploadOutlined />,
                  onClick: props.onInsertImage,
                },
                {
                  key: 'url',
                  label: translate('insertByUrl'),
                  icon: <LinkOutlined />,
                  onClick: props.onInsertImageByUrl,
                },
              ],
            }}
          >
            <span>
              <ToolbarButton
                mobile={false}
                disabled={off || !snapshot.canInsertImage}
                label={translate('insertImage')}
                icon={<PictureOutlined />}
              />
            </span>
          </Dropdown>
        );
      case 'youtube':
        return btn(
          false,
          off || !snapshot.canInsertYoutube,
          translate('insertYoutube'),
          <YoutubeOutlined />,
          props.onInsertYoutube,
        );
      case 'table':
        return (
          <ToolbarButton
            key={item}
            mobile={props.mobile}
            disabled={off || !snapshot.canInsertTable}
            label={translate('insertTable')}
            icon={<TableOutlined />}
            onClick={() => setTableOpen(true)}
          />
        );
      case 'tableActions':
        return (
          <Dropdown
            key={item}
            trigger={['click']}
            disabled={off || !snapshot.inTable}
            menu={{ items: tableMenuItems }}
          >
            <span>
              <ToolbarButton
                mobile={props.mobile}
                active={snapshot.inTable}
                disabled={off || !snapshot.inTable}
                label={translate('tableActions')}
                icon={<MoreOutlined />}
              />
            </span>
          </Dropdown>
        );
      case 'fullscreen':
        return btn(
          props.fullscreen,
          off,
          props.fullscreen ? translate('exitFullscreen') : translate('fullscreen'),
          props.fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />,
          props.onToggleFullscreen,
        );
      case 'more':
        return btn(moreOpen, off, translate('more'), <MoreOutlined />, () =>
          setMoreOpen(true),
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div
        className={mergeClassName(
          'antd-ui-tiptap-toolbar',
          props.position === 'bottom' ? 'antd-ui-tiptap-toolbar-bottom' : undefined,
          props.className,
        )}
        style={props.style}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
          }
        }}
      >
        {props.mobile && props.items.includes('more') ? (
          <>
            <div className="antd-ui-tiptap-toolbar-main">
              {props.items
                .filter((item) => item !== 'more')
                .map((item, index) => renderItem(item, index))}
            </div>
            {renderItem('more', props.items.length)}
          </>
        ) : (
          props.items.map((item, index) => renderItem(item, index))
        )}
      </div>
      <AdaptiveModal
        open={moreOpen}
        title={translate('more')}
        footer={null}
        onCancel={() => setMoreOpen(false)}
      >
        <div className="antd-ui-tiptap-more">
          <div className="antd-ui-tiptap-more-group">
            {props.moreItems.map((item, index) => renderItem(item, index))}
          </div>
        </div>
      </AdaptiveModal>
      <AdaptiveModal
        open={colorOpen != null}
        title={
          colorOpen === 'highlight' ? translate('highlight') : translate('textColor')
        }
        footer={null}
        onCancel={() => setColorOpen(null)}
      >
        {colorOpen === 'highlight' ? (
          <ColorPanel
            colors={props.highlightColors}
            value={snapshot.highlightColor}
            disabled={off || !snapshot.canSetHighlight}
            customLabel={translate('colorCustom')}
            clearLabel={translate('clearHighlight')}
            canClear={snapshot.canUnsetHighlight}
            onPick={(color) => editor.chain().focus().setHighlight({ color }).run()}
            onClear={() => editor.chain().focus().unsetHighlight().run()}
          />
        ) : (
          <ColorPanel
            colors={props.textColors}
            value={snapshot.textColor}
            disabled={off || !snapshot.canSetTextColor}
            customLabel={translate('colorCustom')}
            clearLabel={translate('clearTextColor')}
            canClear={snapshot.canUnsetTextColor}
            onPick={(color) => editor.chain().focus().setColor(color).run()}
            onClear={() => editor.chain().focus().unsetColor().run()}
          />
        )}
      </AdaptiveModal>
      <AdaptiveModal
        open={tableOpen}
        title={translate('tableInsertTitle')}
        footer={null}
        onCancel={() => setTableOpen(false)}
      >
        <Space orientation="vertical" style={{ width: '100%' }}>
          {(
            [
              ['table3x3Header', 3, 3, true],
              ['table4x4Header', 4, 4, true],
              ['table3x3', 3, 3, false],
              ['table2x5Header', 2, 5, true],
            ] as const
          ).map(([key, rows, cols, header]) => (
            <Button
              key={key}
              block
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows, cols, withHeaderRow: header })
                  .run();
                setTableOpen(false);
              }}
            >
              {translate(key)}
            </Button>
          ))}
        </Space>
      </AdaptiveModal>
      <AdaptiveModal
        open={imageOpen}
        title={translate('insertImage')}
        footer={null}
        onCancel={() => setImageOpen(false)}
      >
        <Space orientation="vertical" style={{ width: '100%' }}>
          <Button
            block
            icon={<UploadOutlined />}
            onClick={() => {
              setImageOpen(false);
              props.onInsertImage();
            }}
          >
            {translate('uploadLocal')}
          </Button>
          <Button
            block
            icon={<LinkOutlined />}
            onClick={() => {
              setImageOpen(false);
              props.onInsertImageByUrl();
            }}
          >
            {translate('insertByUrl')}
          </Button>
        </Space>
      </AdaptiveModal>
    </>
  );
};
