import { DuplicateCodeBlock } from '../types';

const DEFAULT_WINDOW_SIZE = 5;  // Minimum lines to consider a "block"
const HASH_BASE = 31;
const HASH_MOD = 1_000_000_007;

/**
 * Detect duplicate code blocks using the Rabin-Karp rolling hash algorithm.
 *
 * 1. Normalize the source (strip whitespace variance, blank lines)
 * 2. Slide a window of N lines and hash each window
 * 3. Group windows with identical hashes
 * 4. Verify content match to eliminate hash collisions
 */
export function analyzeDuplicates(
  source: string,
  windowSize: number = DEFAULT_WINDOW_SIZE
): DuplicateCodeBlock[] {
  const lines = normalizeSource(source);

  if (lines.length < windowSize) return [];

  // Build rolling hashes for every window
  const windowMap = new Map<number, { startLine: number; content: string }[]>();

  for (let i = 0; i <= lines.length - windowSize; i++) {
    const window = lines.slice(i, i + windowSize);
    const content = window.join('\n');
    const hash = rabinKarpHash(content);

    const entries = windowMap.get(hash) ?? [];
    entries.push({ startLine: i + 1, content }); // 1-indexed
    windowMap.set(hash, entries);
  }

  // Filter to groups with 2+ occurrences and verify content match
  const duplicates: DuplicateCodeBlock[] = [];

  for (const [hash, entries] of windowMap) {
    if (entries.length < 2) continue;

    // Group by actual content (eliminates hash collisions)
    const contentGroups = new Map<string, typeof entries>();
    for (const entry of entries) {
      const group = contentGroups.get(entry.content) ?? [];
      group.push(entry);
      contentGroups.set(entry.content, group);
    }

    for (const [content, group] of contentGroups) {
      if (group.length < 2) continue;

      // Skip trivially duplicate blocks (only braces/blank lines)
      if (isTrivialBlock(content)) continue;

      // Remove overlapping windows — keep only non-overlapping occurrences
      const nonOverlapping = removeOverlaps(group, windowSize);
      if (nonOverlapping.length < 2) continue;

      duplicates.push({
        hash: hash.toString(16),
        lineCount: windowSize,
        occurrences: nonOverlapping.map((e) => ({
          startLine: e.startLine,
          endLine: e.startLine + windowSize - 1,
          preview: content.split('\n').slice(0, 3).join(' | '), // First 3 lines
        })),
      });
    }
  }

  return duplicates;
}

// ─── Rabin-Karp Hash ───

function rabinKarpHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * HASH_BASE + str.charCodeAt(i)) % HASH_MOD;
  }
  return hash;
}

// ─── Source Normalization ───

function normalizeSource(source: string): string[] {
  return source
    .split('\n')
    .map((line) => line.trim())           // Remove leading/trailing whitespace
    .filter((line) => line.length > 0)    // Remove blank lines
    .filter((line) => !isComment(line));   // Remove single-line comments
}

function isComment(line: string): boolean {
  return line.startsWith('//') || line.startsWith('/*') || line.startsWith('*');
}

function isTrivialBlock(content: string): boolean {
  const stripped = content.replace(/[{}\s;]/g, '');
  return stripped.length < 10; // Less than 10 meaningful characters
}

// ─── Overlap Removal ───

function removeOverlaps(
  entries: { startLine: number; content: string }[],
  windowSize: number
): { startLine: number; content: string }[] {
  const sorted = [...entries].sort((a, b) => a.startLine - b.startLine);
  const result: typeof entries = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prev = result[result.length - 1];
    if (sorted[i].startLine >= prev.startLine + windowSize) {
      result.push(sorted[i]);
    }
  }

  return result;
}
