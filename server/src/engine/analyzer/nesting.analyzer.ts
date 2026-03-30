import { ExtractedLoop, NestingWarning } from '../types';

const DANGEROUS_DEPTH_THRESHOLD = 3;

/**
 * Analyze loop nesting patterns and flag dangerous deeply-nested functions.
 *
 * Consumes the already-extracted loop data from Phase 5's loop extractor
 * and aggregates it per function to produce actionable warnings.
 */
export function analyzeNesting(loops: ExtractedLoop[]): NestingWarning[] {
  if (loops.length === 0) return [];

  // Group loops by their parent function
  const functionLoops = new Map<string, ExtractedLoop[]>();

  for (const loop of loops) {
    const key = loop.parentFunction ?? '<module-level>';
    const group = functionLoops.get(key) ?? [];
    group.push(loop);
    functionLoops.set(key, group);
  }

  // Analyze each function's loops
  const warnings: NestingWarning[] = [];

  for (const [fnName, fnLoops] of functionLoops) {
    const maxDepth = Math.max(...fnLoops.map((l) => l.nestingDepth));
    const totalNestingScore = fnLoops.reduce((sum, l) => sum + l.nestingDepth, 0);

    if (maxDepth >= DANGEROUS_DEPTH_THRESHOLD) {
      const earliestLine = Math.min(...fnLoops.map((l) => l.startLine));

      warnings.push({
        functionName: fnName,
        maxDepth,
        totalNestingScore,
        startLine: earliestLine,
        suggestion: buildSuggestion(maxDepth),
      });
    }
  }

  return warnings;
}

// ─── Helpers ───

function buildSuggestion(depth: number): string {
  if (depth >= 5) {
    return 'Critical nesting detected. Extract inner logic into separate functions immediately.';
  }
  if (depth >= 4) {
    return 'Deeply nested loops harm readability. Consider using helper functions or early returns.';
  }
  return 'Nesting depth is approaching dangerous levels. Review for simplification opportunities.';
}
