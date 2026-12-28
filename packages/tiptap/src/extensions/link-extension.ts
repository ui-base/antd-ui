import Link, { isAllowedUri, type LinkOptions } from '@tiptap/extension-link';
import {
  combineTransactionSteps,
  findChildrenInRange,
  getChangedRanges,
  getMarksBetween,
  markPasteRule,
  type PasteRuleMatch,
} from '@tiptap/core';
import type { MarkType } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';

import { findUrlsInText, resolveAutolinkInWord } from '../link/link-url.ts';

const UNICODE_WHITESPACE_PATTERN =
  '[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]';
const UNICODE_WHITESPACE_REGEX = new RegExp(UNICODE_WHITESPACE_PATTERN);
const UNICODE_WHITESPACE_REGEX_END = new RegExp(`${UNICODE_WHITESPACE_PATTERN}$`);

type AutolinkOptions = {
  type: MarkType;
  defaultProtocol: string;
  validate: (url: string) => boolean;
  shouldAutoLink: (url: string) => boolean;
};

function createAutolinkPlugin(options: AutolinkOptions): Plugin {
  return new Plugin({
    key: new PluginKey('tiptapAutolink'),
    appendTransaction: (transactions, oldState, newState) => {
      const docChanges =
        transactions.some((transaction) => transaction.docChanged) &&
        !oldState.doc.eq(newState.doc);
      const preventAutolink = transactions.some((transaction) =>
        transaction.getMeta('preventAutolink'),
      );

      if (!docChanges || preventAutolink) {
        return;
      }

      const { tr } = newState;
      const transform = combineTransactionSteps(oldState.doc, [...transactions]);
      const changes = getChangedRanges(transform);

      changes.forEach(({ newRange }) => {
        const nodesInChangedRanges = findChildrenInRange(
          newState.doc,
          newRange,
          (node) => node.isTextblock,
        );

        let textBlock: { pos: number; node: { nodeSize: number } } | undefined;
        let textBeforeWhitespace: string | undefined;

        if (nodesInChangedRanges.length > 1) {
          const block = nodesInChangedRanges[0];
          if (!block) return;
          textBlock = block;
          textBeforeWhitespace = newState.doc.textBetween(
            block.pos,
            block.pos + block.node.nodeSize,
            undefined,
            ' ',
          );
        } else if (nodesInChangedRanges.length) {
          const endText = newState.doc.textBetween(newRange.from, newRange.to, ' ', ' ');
          if (!UNICODE_WHITESPACE_REGEX_END.test(endText)) {
            return;
          }
          const block = nodesInChangedRanges[0];
          if (!block) return;
          textBlock = block;
          textBeforeWhitespace = newState.doc.textBetween(
            block.pos,
            newRange.to,
            undefined,
            ' ',
          );
        }

        if (!textBlock || !textBeforeWhitespace) {
          return;
        }

        const wordsBeforeWhitespace = textBeforeWhitespace
          .split(UNICODE_WHITESPACE_REGEX)
          .filter(Boolean);
        if (wordsBeforeWhitespace.length <= 0) {
          return;
        }

        const lastWordBeforeSpace = wordsBeforeWhitespace.at(-1);
        if (!lastWordBeforeSpace) {
          return;
        }

        const lastWordAndBlockOffset =
          textBlock.pos + textBeforeWhitespace.lastIndexOf(lastWordBeforeSpace);

        const link = resolveAutolinkInWord(lastWordBeforeSpace, options.defaultProtocol);
        if (!link) {
          return;
        }

        const from = lastWordAndBlockOffset + link.start + 1;
        const to = lastWordAndBlockOffset + link.end + 1;
        const wordFrom = lastWordAndBlockOffset + 1;
        const wordTo = lastWordAndBlockOffset + lastWordBeforeSpace.length + 1;

        if (
          newState.schema.marks['code'] &&
          newState.doc.rangeHasMark(from, to, newState.schema.marks['code'])
        ) {
          return;
        }
        if (!options.validate(link.value) || !options.shouldAutoLink(link.value)) {
          return;
        }

        // 清除同单词内可能由默认 linkify 产生的部分链接，再应用完整链接
        tr.removeMark(wordFrom, wordTo, options.type);
        if (
          getMarksBetween(from, to, newState.doc).some(
            (item) => item.mark.type === options.type,
          )
        ) {
          tr.removeMark(from, to, options.type);
        }

        tr.addMark(
          from,
          to,
          options.type.create({
            href: link.href,
          }),
        );
      });

      if (!tr.steps.length) {
        return;
      }

      return tr;
    },
  });
}

/** 修复 linkifyjs 无法识别无协议域名中下划线/连字符的问题 */
export const TiptapLink = Link.extend({
  addPasteRules() {
    return [
      markPasteRule({
        find: (text) => {
          const foundLinks: PasteRuleMatch[] = [];
          if (!text) {
            return foundLinks;
          }

          const { protocols, defaultProtocol } = this.options;
          for (const link of findUrlsInText(text, defaultProtocol)) {
            if (
              !this.options.isAllowedUri(link.value, {
                defaultValidate: (href) => !!isAllowedUri(href, protocols),
                protocols,
                defaultProtocol,
              })
            ) {
              continue;
            }
            if (!this.options.shouldAutoLink(link.value)) {
              continue;
            }

            foundLinks.push({
              text: link.value,
              data: { href: link.href },
              index: link.start,
            });
          }

          return foundLinks;
        },
        type: this.type,
        getAttributes: (match) => ({
          href: match.data?.['href'],
        }),
      }),
    ];
  },

  addProseMirrorPlugins() {
    const plugins = this.parent?.() ?? [];
    const { protocols, defaultProtocol } = this.options as LinkOptions;

    return [
      createAutolinkPlugin({
        type: this.type,
        defaultProtocol,
        validate: (url) =>
          !!this.options.isAllowedUri(url, {
            defaultValidate: (href) => !!isAllowedUri(href, protocols),
            protocols,
            defaultProtocol,
          }),
        shouldAutoLink: this.options.shouldAutoLink,
      }),
      ...plugins,
    ];
  },
});
