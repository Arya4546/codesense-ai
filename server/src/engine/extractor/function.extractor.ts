import ts from 'typescript';
import { ExtractedFunction } from '../types';
import { getLineNumber } from '../parser';

/**
 * Extract all function declarations, arrow functions, and methods.
 */
export function extractFunctions(sourceFile: ts.SourceFile): ExtractedFunction[] {
  const functions: ExtractedFunction[] = [];

  function visit(node: ts.Node) {
    // ─── Regular function declarations ───
    if (ts.isFunctionDeclaration(node) && node.name) {
      functions.push(buildFunctionInfo(node, node.name.text, 'function', sourceFile));
    }

    // ─── Arrow functions assigned to a variable ───
    if (ts.isVariableDeclaration(node) && node.initializer && ts.isArrowFunction(node.initializer)) {
      const name = ts.isIdentifier(node.name) ? node.name.text : '<anonymous>';
      functions.push(buildFunctionInfo(node.initializer, name, 'arrow', sourceFile));
    }

    // ─── Class methods ───
    if (ts.isMethodDeclaration(node) && node.name) {
      const name = ts.isIdentifier(node.name) ? node.name.text : '<computed>';
      functions.push(buildFunctionInfo(node, name, 'method', sourceFile));
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return functions;
}

function buildFunctionInfo(
  node: ts.Node,
  name: string,
  type: ExtractedFunction['type'],
  sourceFile: ts.SourceFile
): ExtractedFunction {
  const startLine = getLineNumber(sourceFile, node.getStart(sourceFile));
  const endLine = getLineNumber(sourceFile, node.getEnd());

  // Count parameters
  let paramCount = 0;
  if ('parameters' in node && Array.isArray((node as any).parameters)) {
    paramCount = (node as any).parameters.length;
  }

  // Check modifiers
  const modifiers = ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined;
  const isAsync = modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword) || false;
  const isExported = modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) || false;

  return {
    name,
    type,
    startLine,
    endLine,
    lineCount: endLine - startLine + 1,
    paramCount,
    isAsync,
    isExported,
  };
}
