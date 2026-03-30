import ts from 'typescript';
import { RecursionInfo } from '../types';
import { getLineNumber } from '../parser';

/**
 * Detect direct and indirect recursion in a source file.
 *
 * Direct:   function A calls A.
 * Indirect: function A calls B, and B calls A.
 */
export function analyzeRecursion(sourceFile: ts.SourceFile): RecursionInfo[] {
  const results: RecursionInfo[] = [];

  // 1. Build a call graph: functionName → Set of called function names
  const callGraph = new Map<string, { calls: Set<string>; startLine: number }>();

  function visitRoot(node: ts.Node) {
    const fnInfo = getFnName(node, sourceFile);

    if (fnInfo) {
      const calls = new Set<string>();
      collectCalls(node, calls);
      callGraph.set(fnInfo.name, { calls, startLine: fnInfo.startLine });
    }

    ts.forEachChild(node, visitRoot);
  }

  visitRoot(sourceFile);

  // 2. Detect recursion from the call graph
  for (const [fnName, { calls, startLine }] of callGraph) {
    // Direct recursion: A calls A
    if (calls.has(fnName)) {
      results.push({
        functionName: fnName,
        type: 'direct',
        calledFunction: fnName,
        startLine,
      });
    }

    // Indirect recursion: A calls B, and B calls A
    for (const calledFn of calls) {
      if (calledFn === fnName) continue; // Already handled above
      const targetEntry = callGraph.get(calledFn);
      if (targetEntry?.calls.has(fnName)) {
        results.push({
          functionName: fnName,
          type: 'indirect',
          calledFunction: calledFn,
          startLine,
        });
      }
    }
  }

  return results;
}

// ─── Helpers ───

/** Collect all function call identifiers within a node's subtree. */
function collectCalls(root: ts.Node, calls: Set<string>) {
  function walk(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const name = getCallName(node);
      if (name) calls.add(name);
    }
    ts.forEachChild(node, walk);
  }

  const body = getFnBody(root);
  if (body) ts.forEachChild(body, walk);
}

/** Extract the function name from a CallExpression. */
function getCallName(node: ts.CallExpression): string | null {
  // Simple call: foo()
  if (ts.isIdentifier(node.expression)) {
    return node.expression.text;
  }
  // Property access: this.foo() or obj.foo() — use the method name
  if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.name)) {
    return node.expression.name.text;
  }
  return null;
}

/** Get function name and start line from a function-like node. */
function getFnName(
  node: ts.Node,
  sourceFile: ts.SourceFile
): { name: string; startLine: number } | null {
  if (ts.isFunctionDeclaration(node) && node.name) {
    return { name: node.name.text, startLine: getLineNumber(sourceFile, node.getStart(sourceFile)) };
  }
  if (ts.isMethodDeclaration(node) && ts.isIdentifier(node.name)) {
    return { name: node.name.text, startLine: getLineNumber(sourceFile, node.getStart(sourceFile)) };
  }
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
function getFnBody(node: ts.Node): ts.Node | null {
  if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) return node.body ?? null;
  if (ts.isVariableDeclaration(node) && node.initializer && ts.isArrowFunction(node.initializer)) {
    return node.initializer.body;
  }
  return null;
}
