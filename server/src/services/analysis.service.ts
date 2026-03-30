import { parseSource } from '../engine/parser';
import { extractFunctions } from '../engine/extractor/function.extractor';
import { extractLoops } from '../engine/extractor/loop.extractor';
import { extractConditions } from '../engine/extractor/condition.extractor';
import { analyzeComplexity } from '../engine/analyzer/complexity.analyzer';
import { analyzeNesting } from '../engine/analyzer/nesting.analyzer';
import { analyzeRecursion } from '../engine/analyzer/recursion.analyzer';
import { analyzeDuplicates } from '../engine/analyzer/duplicate.analyzer';
import { AIService } from './ai.service';
import { GitHubDiffService, PRFileWithContent } from './github.diff.service';
import { FileAnalysis } from '../engine/types';

export class AnalysisService {

  /**
   * Full pipeline: Fetch PR files → Parse → Extract → Analyze → AI Review → Return results
   */
  static async analyzePR(
    owner: string,
    repo: string,
    prNumber: number,
    token: string
  ): Promise<FileAnalysis[]> {
    // 1. Fetch changed files with content
    const files = await GitHubDiffService.getAnalyzableFiles(owner, repo, prNumber, token);

    if (files.length === 0) {
      console.log('ℹ️  No analyzable JS/TS files found in this PR.');
      return [];
    }

    console.log(`📂 Found ${files.length} analyzable file(s)`);

    // 2. Analyze each file
    const results: FileAnalysis[] = [];

    for (const file of files) {
      try {
        const analysis = await this.analyzeFile(file);
        results.push(analysis);
        this.logFileResult(analysis);
      } catch (err: any) {
        console.warn(`   ⚠️  Failed to parse ${file.filename}: ${err.message}`);
      }
    }

    return results;
  }

  /**
   * Analyze a single file: Parse AST → Extract → Analyze → AI Review → Metrics
   */
  private static async analyzeFile(file: PRFileWithContent): Promise<FileAnalysis> {
    const sourceFile = parseSource(file.content, file.filename);

    // ── Phase 5: Extract structural data ──
    const functions = extractFunctions(sourceFile);
    const loops = extractLoops(sourceFile);
    const conditions = extractConditions(sourceFile);

    // ── Phase 6: Run DSA analyzers ──
    const complexity = analyzeComplexity(sourceFile);
    const nestingWarnings = analyzeNesting(loops);
    const recursions = analyzeRecursion(sourceFile);
    const duplicates = analyzeDuplicates(file.content);

    // ── Pre-compute metrics for AI context ──
    const complexities = complexity.map((c) => c.cyclomaticComplexity);
    const avgComplexity = complexities.length > 0
      ? Math.round((complexities.reduce((a, b) => a + b, 0) / complexities.length) * 100) / 100
      : 0;
    const maxComplexity = complexities.length > 0
      ? Math.max(...complexities)
      : 0;

    // ── Phase 7: AI Code Review ──
    const aiReview = await AIService.generateReview({
      filename: file.filename,
      language: file.language,
      functions,
      loops,
      conditions,
      complexity,
      nestingWarnings,
      recursions,
      duplicates,
      metrics: {
        totalFunctions: functions.length,
        totalLoops: loops.length,
        maxNestingDepth: loops.length > 0 ? Math.max(...loops.map(l => l.nestingDepth)) : 0,
        totalConditions: conditions.length,
        totalLines: file.content.split('\n').length,
        avgComplexity,
        maxComplexity,
        hasRecursion: recursions.length > 0,
        duplicateBlockCount: duplicates.length
      }
    }, file.content);

    // ── Final Metadata ──
    const totalLines = file.content.split('\n').length;
    const maxNestingDepth = loops.length > 0
      ? Math.max(...loops.map((l) => l.nestingDepth))
      : 0;

    return {
      filename: file.filename,
      language: file.language,
      functions,
      loops,
      conditions,
      complexity,
      nestingWarnings,
      recursions,
      duplicates,
      aiReview: aiReview ?? undefined,
      metrics: {
        totalFunctions: functions.length,
        totalLoops: loops.length,
        maxNestingDepth,
        totalConditions: conditions.length,
        totalLines,
        avgComplexity,
        maxComplexity,
        hasRecursion: recursions.length > 0,
        duplicateBlockCount: duplicates.length,
      },
    };
  }

  /**
   * Log a concise summary of one file's analysis to the console.
   */
  private static logFileResult(a: FileAnalysis): void {
    const parts = [
      `${a.metrics.totalFunctions} fns`,
      `${a.metrics.totalLoops} loops`,
      `complexity: avg ${a.metrics.avgComplexity} / max ${a.metrics.maxComplexity}`,
    ];
    if (a.metrics.hasRecursion) parts.push('⚡ recursion');
    if (a.metrics.duplicateBlockCount > 0) parts.push(`🔁 ${a.metrics.duplicateBlockCount} dups`);
    if (a.nestingWarnings.length > 0) parts.push(`⚠️  ${a.nestingWarnings.length} nesting warnings`);
    if (a.aiReview) parts.push('🤖 AI review');

    console.log(`   ✔ ${a.filename}: ${parts.join(', ')}`);
  }
}


