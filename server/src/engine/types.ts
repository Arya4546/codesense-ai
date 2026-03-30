// ─── Extracted Function Info ───
export interface ExtractedFunction {
  name: string;
  type: 'function' | 'arrow' | 'method';
  startLine: number;
  endLine: number;
  lineCount: number;
  paramCount: number;
  isAsync: boolean;
  isExported: boolean;
}

// ─── Extracted Loop Info ───
export interface ExtractedLoop {
  type: 'for' | 'while' | 'do-while' | 'for-in' | 'for-of';
  startLine: number;
  endLine: number;
  nestingDepth: number;       // 0 = top-level, 1 = nested once, etc.
  parentFunction: string | null;
}

// ─── Extracted Condition Info ───
export interface ExtractedCondition {
  type: 'if' | 'ternary' | 'switch';
  startLine: number;
  branches: number;           // Number of if/else-if/else branches
  parentFunction: string | null;
}

// ─── Phase 6: DSA Analysis Types ───

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface FunctionComplexity {
  functionName: string;
  startLine: number;
  cyclomaticComplexity: number;
  riskLevel: RiskLevel;
}

export interface NestingWarning {
  functionName: string;
  maxDepth: number;
  totalNestingScore: number;  // Sum of all loop depths in this function
  startLine: number;
  suggestion: string;
}

export interface RecursionInfo {
  functionName: string;
  type: 'direct' | 'indirect';
  calledFunction: string;     // The function being called recursively
  startLine: number;
}

export interface DuplicateCodeBlock {
  hash: string;
  lineCount: number;
  occurrences: { startLine: number; endLine: number; preview: string }[];
}

export interface AIReview {
  summary: string;
  issues: { line: number; description: string; severity: 'low' | 'medium' | 'high' }[];
  optimizations: { suggestion: string; benefitedMetric: string }[];
}

// ─── Per-File Analysis Result ───
export interface FileAnalysis {
  filename: string;
  language: string;

  // Phase 5: Extractors
  functions: ExtractedFunction[];
  loops: ExtractedLoop[];
  conditions: ExtractedCondition[];

  // Phase 6: Analyzers
  complexity: FunctionComplexity[];
  nestingWarnings: NestingWarning[];
  recursions: RecursionInfo[];
  duplicates: DuplicateCodeBlock[];

  // Phase 7: AI Integration
  aiReview?: AIReview;

  metrics: {

    totalFunctions: number;
    totalLoops: number;
    maxNestingDepth: number;
    totalConditions: number;
    totalLines: number;
    // Phase 6 metrics
    avgComplexity: number;
    maxComplexity: number;
    hasRecursion: boolean;
    duplicateBlockCount: number;
  };
}

