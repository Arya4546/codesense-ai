import ts from 'typescript';

/**
 * Parse source code into a TypeScript AST.
 * Works for both .ts and .js files.
 */
export function parseSource(code: string, filename: string): ts.SourceFile {
  const scriptKind = filename.endsWith('.tsx') ? ts.ScriptKind.TSX
    : filename.endsWith('.jsx') ? ts.ScriptKind.JSX
    : filename.endsWith('.ts') ? ts.ScriptKind.TS
    : ts.ScriptKind.JS;

  return ts.createSourceFile(
    filename,
    code,
    ts.ScriptTarget.Latest,
    true,  // setParentNodes — critical for tree traversal
    scriptKind
  );
}

/**
 * Get the 1-based line number for a position in the source file.
 */
export function getLineNumber(sourceFile: ts.SourceFile, pos: number): number {
  return sourceFile.getLineAndCharacterOfPosition(pos).line + 1;
}
