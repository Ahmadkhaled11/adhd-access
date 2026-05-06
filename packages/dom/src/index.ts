import { type BionicOptions, type BionicTagName, toBionicSegments } from '@adhd-access/core';

export interface Controller {
  enable(): void;
  disable(): void;
  toggle(force?: boolean): void;
  refresh(): void;
  destroy(): void;
  readonly enabled: boolean;
}

export interface BionicDomOptions extends BionicOptions {
  includeSelector?: string;
  excludeSelector?: string;
}

interface ReplacementRecord {
  start: Comment;
  end: Comment;
  text: string;
}

const DEFAULT_SKIP_SELECTOR = [
  'script',
  'style',
  'textarea',
  'input',
  'select',
  'option',
  'button',
  'code',
  'pre',
  'kbd',
  'samp',
  'svg',
  'math',
  'canvas',
  'noscript',
  'iframe',
  '[contenteditable="true"]',
  '[data-adhd-access-skip]',
  '[data-adhd-access-root]'
].join(',');

function getDefaultRoot(): ParentNode {
  if (typeof document === 'undefined' || !document.body) {
    throw new Error('ADHD Access DOM tools require a browser document.');
  }

  return document.body;
}

function ownerDocumentFor(root: ParentNode): Document {
  if ('nodeType' in root && root.nodeType === 9) return root as Document;

  const ownerDocument = (root as Node).ownerDocument;
  if (!ownerDocument) throw new Error('Root node must belong to a document.');

  return ownerDocument;
}

function closestElement(node: Node): Element | null {
  return node.parentElement;
}

function shouldSkipTextNode(node: Text, options: BionicDomOptions): boolean {
  if (!node.nodeValue || node.nodeValue.trim().length === 0) return true;

  const parent = closestElement(node);
  if (!parent) return true;
  if (parent.closest(DEFAULT_SKIP_SELECTOR)) return true;
  if (options.excludeSelector && parent.closest(options.excludeSelector)) return true;
  if (options.includeSelector && !parent.closest(options.includeSelector)) return true;

  return false;
}

function createFixationElement(doc: Document, tagName: BionicTagName | undefined, className: string | undefined, text: string): HTMLElement {
  const tag = tagName ?? 'strong';
  const element = doc.createElement(tag);
  element.textContent = text;

  if (className) {
    element.className = className;
  }

  return element;
}

function createReplacement(doc: Document, text: string, options: BionicDomOptions): { fragment: DocumentFragment; start: Comment; end: Comment } {
  const fragment = doc.createDocumentFragment();
  const start = doc.createComment('adhd-access:start');
  const end = doc.createComment('adhd-access:end');

  fragment.appendChild(start);

  for (const segment of toBionicSegments(text, options)) {
    fragment.appendChild(
      segment.fixated
        ? createFixationElement(doc, options.tagName, options.className ?? 'adhd-access-bionic', segment.text)
        : doc.createTextNode(segment.text)
    );
  }

  fragment.appendChild(end);
  return { fragment, start, end };
}

function collectTextNodes(root: ParentNode, options: BionicDomOptions): Text[] {
  const doc = ownerDocumentFor(root);
  const nodeFilter = doc.defaultView?.NodeFilter;
  const walker = doc.createTreeWalker(
    root,
    nodeFilter?.SHOW_TEXT ?? 4,
    {
      acceptNode(node) {
        return shouldSkipTextNode(node as Text, options)
          ? nodeFilter?.FILTER_REJECT ?? 2
          : nodeFilter?.FILTER_ACCEPT ?? 1;
      }
    }
  );

  const nodes: Text[] = [];
  let current = walker.nextNode();

  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }

  return nodes;
}

function restoreRecord(doc: Document, record: ReplacementRecord): void {
  const parent = record.start.parentNode ?? record.end.parentNode;
  if (!parent) return;

  const restored = doc.createTextNode(record.text);
  parent.insertBefore(restored, record.start);

  let current: ChildNode | null = record.start;
  while (current) {
    const next: ChildNode | null = current.nextSibling;
    parent.removeChild(current);
    if (current === record.end) break;
    current = next;
  }
}

export function createBionicController(root: ParentNode = getDefaultRoot(), options: BionicDomOptions = {}): Controller {
  const doc = ownerDocumentFor(root);
  let records: ReplacementRecord[] = [];
  let isEnabled = false;

  const controller: Controller = {
    get enabled() {
      return isEnabled;
    },

    enable() {
      if (isEnabled) return;

      const textNodes = collectTextNodes(root, options);
      records = [];

      for (const textNode of textNodes) {
        const parent = textNode.parentNode;
        const text = textNode.nodeValue ?? '';
        if (!parent) continue;

        const replacement = createReplacement(doc, text, options);
        parent.replaceChild(replacement.fragment, textNode);
        records.push({ start: replacement.start, end: replacement.end, text });
      }

      isEnabled = true;
    },

    disable() {
      if (!isEnabled) return;

      for (const record of [...records].reverse()) {
        restoreRecord(doc, record);
      }

      records = [];
      isEnabled = false;
    },

    toggle(force?: boolean) {
      const next = typeof force === 'boolean' ? force : !isEnabled;
      if (next) controller.enable();
      else controller.disable();
    },

    refresh() {
      if (!isEnabled) return;
      controller.disable();
      controller.enable();
    },

    destroy() {
      controller.disable();
      records = [];
    }
  };

  return controller;
}
