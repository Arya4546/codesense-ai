import ts from 'typescript';
import { ExtractedCondition } from '../types';
import { getLineNumber } from '../parser';

/**
 * Extract all conditional logic (if/switch/ternary).
 */
export function extractConditions(sourceFile: ts.SourceFile): ExtractedCondition[] {
  const conditions: ExtractedCondition[] = [];

  function visit(node: ts.Node, parentFn: string | null) {
    // ─── If statements ───
    if (ts.isIfStatement(node)) {
      conditions.push({
        type: 'if',
        startLine: getLineNumber(sourceFile, node.getStart(sourceFile)),
        branches: countIfBranches(node),
        parentFunction: parentFn,
      });
    }

    // ─── Switch statements ───
    if (ts.isSwitchStatement(node)) {
      conditions.push({
        type: 'switch',
        startLine: getLineNumber(sourceFile, node.getStart(sourceFile)),
        branches: node.caseBlock.clauses.length,
        parentFunction: parentFn,
      });
    }

    // ─── Ternary expressions ───
    if (ts.isConditionalExpression(node)) {
      conditions.push({
        type: 'ternary',
        startLine: getLineNumber(sourceFile, node.getStart(sourceFile)),
        branches: 2,
        parentFunction: parentFn,
      });
    }

    // Track parent function
    let currentFn = parentFn;
    if (ts.isFunctionDeclaration(node) && node.name) currentFn = node.name.text;
    if (ts.isMethodDeclaration(node) && ts.isIdentifier(node.name)) currentFn = node.name.text;

    ts.forEachChild(node, (child) => visit(child, currentFn));
  }

  visit(sourceFile, null);
  return conditions;
}

function countIfBranches(node: ts.IfStatement): number {
  let count = 1; // The 'if' itself
  if (node.elseStatement) {
    if (ts.isIfStatement(node.elseStatement)) {
      count += countIfBranches(node.elseStatement); // else-if chain
    } else {
      count += 1; // final 'else'
    }
  }
  return count;
}
