export type BionicTagName = 'strong' | 'b' | 'span';

export interface BionicOptions {
  fixation?: number;
  minWordLength?: number;
  tagName?: BionicTagName;
  className?: string;
}

export interface BionicSegment {
  text: string;
  fixated: boolean;
}

interface NormalizedBionicOptions {
  fixation: number;
  minWordLength: number;
  tagName: BionicTagName;
  className?: string;
}

const WORD_PATTERN = /[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}'’_-]*[\p{L}\p{N}])?/gu;
const ALLOWED_TAGS = new Set<BionicTagName>(['strong', 'b', 'span']);

function normalizeOptions(options: BionicOptions = {}): NormalizedBionicOptions {
  const fixation = Number.isFinite(options.fixation) ? Number(options.fixation) : 0.5;
  const minWordLength = Number.isFinite(options.minWordLength) ? Math.max(1, Math.floor(Number(options.minWordLength))) : 1;
  const tagName = options.tagName && ALLOWED_TAGS.has(options.tagName) ? options.tagName : 'strong';

  const normalized: NormalizedBionicOptions = {
    fixation: Math.min(1, Math.max(0.1, fixation)),
    minWordLength,
    tagName
  };

  if (options.className) {
    normalized.className = options.className;
  }

  return normalized;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function classAttribute(className: string | undefined): string {
  return className ? ` class="${escapeHtml(className)}"` : '';
}

export function segmentWord(word: string, options: BionicOptions = {}): BionicSegment[] {
  if (typeof word !== 'string' || word.length === 0) return [];

  const normalized = normalizeOptions(options);
  const characters = Array.from(word);

  if (characters.length < normalized.minWordLength) {
    return [{ text: word, fixated: false }];
  }

  const splitAt = Math.max(1, Math.min(characters.length, Math.ceil(characters.length * normalized.fixation)));

  return [
    { text: characters.slice(0, splitAt).join(''), fixated: true },
    { text: characters.slice(splitAt).join(''), fixated: false }
  ].filter((segment) => segment.text.length > 0);
}

export function toBionicSegments(text: string, options: BionicOptions = {}): BionicSegment[] {
  if (typeof text !== 'string' || text.length === 0) return [];

  const segments: BionicSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(WORD_PATTERN)) {
    const word = match[0];
    const index = match.index ?? 0;

    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), fixated: false });
    }

    segments.push(...segmentWord(word, options));
    lastIndex = index + word.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), fixated: false });
  }

  return segments;
}

export function bionicWord(word: string, options: BionicOptions = {}): string {
  const normalized = normalizeOptions(options);
  const tag = normalized.tagName;

  return segmentWord(word, normalized)
    .map((segment) => {
      const value = escapeHtml(segment.text);
      return segment.fixated ? `<${tag}${classAttribute(normalized.className)}>${value}</${tag}>` : value;
    })
    .join('');
}

export function toBionicHtml(text: string, options: BionicOptions = {}): string {
  const normalized = normalizeOptions(options);
  const tag = normalized.tagName;

  return toBionicSegments(text, normalized)
    .map((segment) => {
      const value = escapeHtml(segment.text);
      return segment.fixated ? `<${tag}${classAttribute(normalized.className)}>${value}</${tag}>` : value;
    })
    .join('');
}

export const bionicText = toBionicHtml;
