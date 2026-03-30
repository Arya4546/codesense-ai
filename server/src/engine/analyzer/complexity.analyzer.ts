import ts from 'typescript';
import { FunctionComplexity, RiskLevel } from '../types';
import { getLineNumber } from '../parser';

// ─── Decision-point node kinds that increment complexity ───
const DECISION_KINDS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.IfStatement,
  ts.SyntaxKind.ConditionalExpression,       // ternary ? :
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CatchClause,
  ts.SyntaxKind.CaseClause,                  // each case in switch
]);

// Logical operators: &&, ||, ??
const LOGICAL_OPERATORS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.AmpersandAmpersandToken,     // &&
  ts.SyntaxKind.BarBarToken,                 // ||
  ts.SyntaxKind.QuestionQuestionToken,       // ??
]);

/**
 * Calculate cyclomatic complexity for every function in a source file.
 * 
 * Cyclomatic Complexity = 1 + (number of decision points)
 *
 * Each if, loop, case, catch, ternary, and logical operator (&&, ||, ??)
 * adds one decision point.
 */
export function analyzeComplexity(sourceFile: ts.SourceFile): FunctionComplexity[] {
  const results: FunctionComplexity[] = [];

  function visitRoot(node: ts.Node) {
    const fnInfo = getFunctionMeta(node, sourceFile);

    if (fnInfo) {
      const complexity = 1 + countDecisionPoints(node);
      results.push({
        functionName: fnInfo.name,
        startLine: fnInfo.startLine,
        cyclomaticComplexity: complexity,
        riskLevel: classifyRisk(complexity),
      });
    }

    ts.forEachChild(node, visitRoot);
  }

  visitRoot(sourceFile);
  return results;
}

// ─── Helpers ───

/** Recursively count all decision points inside a function body. */
function countDecisionPoints(root: ts.Node): number {
  let count = 0;

  function walk(node: ts.Node) {
    // Count decision-point nodes
    if (DECISION_KINDS.has(node.kind)) {
      count++;
    }

    // Count logical operators in binary expressions
    if (ts.isBinaryExpression(node) && LOGICAL_OPERATORS.has(node.operatorToken.kind)) {
      count++;
    }

    ts.forEachChild(node, walk);
  }

  // Walk only the body, not the function signature
  const body = getFunctionBody(root);
  if (body) {
    ts.forEachChild(body, walk);
  }

  return count;
}

/** Extract function name and start line from a function-like node. */
function getFunctionMeta(
  node: ts.Node,
  sourceFile: ts.SourceFile
): { name: string; startLine: number } | null {
  if (ts.isFunctionDeclaration(node) && node.name) {
    return { name: node.name.text, startLine: getLineNumber(sourceFile, node.getStart(sourceFile)) };
  }

  if (ts.isMethodDeclaration(node) && ts.isIdentifier(node.name)) {
    return { name: node.name.text, startLine: getLineNumber(sourceFile, node.getStart(sourceFile)) };
  }

  // Arrow functions assigned to a variable: const foo = () => {}
  if (
    ts.isVariableDeclaration(node) &&
    node.initializer &&
    ts.isArrowFunction(node.initializer) &&
    ts.isIdentifier(node.name)
  ) {
    return { name: node.name.text, startLine: getLineNumber(sourceFile, node.getStart(sourceFile)) };
  }

  return null;
}

/** Get the body of a function-like node. */
function getFunctionBody(node: ts.Node): ts.Node | null {
  if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) {
    return node.body ?? null;
  }
  if (ts.isVariableDeclaration(node) && node.initializer && ts.isArrowFunction(node.initializer)) {
    return node.initializer.body;
  }
  return null;
}

/** Map a numeric complexity score to a human-readable risk level. */
function classifyRisk(complexity: number): RiskLevel {
  if (complexity <= 5) return 'low';
  if (complexity <= 10) return 'moderate';
  if (complexity <= 20) return 'high';
  return 'critical';
}
