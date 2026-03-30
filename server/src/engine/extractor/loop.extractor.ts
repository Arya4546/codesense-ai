import ts from 'typescript';
import { ExtractedLoop } from '../types';
import { getLineNumber } from '../parser';

/**
 * Extract all loops and their nesting depth.
 */
export function extractLoops(sourceFile: ts.SourceFile): ExtractedLoop[] {
  const loops: ExtractedLoop[] = [];

  function visit(node: ts.Node, depth: number, parentFn: string | null) {
    const loopType = getLoopType(node);

    if (loopType) {
      loops.push({
        type: loopType,
        startLine: getLineNumber(sourceFile, node.getStart(sourceFile)),
        endLine: getLineNumber(sourceFile, node.getEnd()),
        nestingDepth: depth,
        parentFunction: parentFn,
      });

      // Recurse deeper for nested loops
      ts.forEachChild(node, (child) => visit(child, depth + 1, parentFn));
      return;
    }

    // Track parent function name
    let currentFn = parentFn;
    if (ts.isFunctionDeclaration(node) && node.name) currentFn = node.name.text;
    if (ts.isMethodDeclaration(node) && ts.isIdentifier(node.name)) currentFn = node.name.text;
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isArrowFunction(node.initializer)) {
      currentFn = node.name.text;
    }

    ts.forEachChild(node, (child) => visit(child, depth, currentFn));
  }

  visit(sourceFile, 0, null);
  return loops;
}

function getLoopType(node: ts.Node): ExtractedLoop['type'] | null {
  if (ts.isForStatement(node)) return 'for';
  if (ts.isWhileStatement(node)) return 'while';
  if (ts.isDoStatement(node)) return 'do-while';
  if (ts.isForInStatement(node)) return 'for-in';
  if (ts.isForOfStatement(node)) return 'for-of';
  return null;
}
