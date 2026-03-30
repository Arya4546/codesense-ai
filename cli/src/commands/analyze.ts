import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import Table from 'cli-table3';

interface AnalyzeOptions {
  ext: string;
  json?: boolean;
}

interface FileAnalysis {
  filePath: string;
  functions: number;
  loops: number;
  maxComplexity: number;
  hasRecursion: boolean;
  duplicateBlocks: number;
  lines: number;
}

/**
 * Recursively collects files matching the given extensions.
 */
function collectFiles(dir: string, extensions: string[]): string[] {
  const results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    // Skip common non-source directories
    if (entry.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'build', '.next', 'coverage'].includes(entry.name)) continue;
      results.push(...collectFiles(fullPath, extensions));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).slice(1);
      if (extensions.includes(ext)) {
        results.push(fullPath);
      }
    }
  }

  return results;
}

/**
 * Lightweight local AST-style analysis (pattern-based for CLI speed).
 */
function analyzeFile(filePath: string): FileAnalysis {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  // Count functions (function declarations, arrow functions, methods)
  const funcMatches = content.match(/\b(function\s+\w+|=>\s*{|\w+\s*\([^)]*\)\s*{)/g);
  const functions = funcMatches ? funcMatches.length : 0;

  // Count loops
  const loopMatches = content.match(/\b(for\s*\(|while\s*\(|do\s*{|\.forEach\(|\.map\(|\.reduce\(|\.filter\()/g);
  const loops = loopMatches ? loopMatches.length : 0;

  // Estimate cyclomatic complexity (if/else/switch/case/for/while/catch/&&/||/?)
  const complexityTokens = content.match(/\b(if|else if|switch|case|for|while|catch)\b|\&\&|\|\||\?[^:]/g);
  const maxComplexity = complexityTokens ? complexityTokens.length : 0;

  // Detect recursion (function name appearing within its own body — simplified)
  const funcNames = content.match(/function\s+(\w+)/g)?.map(m => m.replace('function ', '')) || [];
  const hasRecursion = funcNames.some(name => {
    const regex = new RegExp(`\\b${name}\\s*\\(`, 'g');
    const matches = content.match(regex);
    return matches && matches.length > 1;
  });

  // Detect duplicate blocks (lines appearing more than once, min 3 lines)
  let duplicateBlocks = 0;
  const lineGroups: Record<string, number> = {};
  for (let i = 0; i < lines.length - 2; i++) {
    const block = lines.slice(i, i + 3).map(l => l.trim()).join('|');
    if (block.replace(/\|/g, '').length > 10) {
      lineGroups[block] = (lineGroups[block] || 0) + 1;
    }
  }
  duplicateBlocks = Object.values(lineGroups).filter(count => count > 1).length;

  return {
    filePath,
    functions,
    loops,
    maxComplexity,
    hasRecursion,
    duplicateBlocks,
    lines: lines.length,
  };
}

export async function analyzeCommand(targetPath: string, options: AnalyzeOptions) {
  const extensions = options.ext.split(',').map(e => e.trim());
  const resolvedPath = path.resolve(targetPath);

  if (!fs.existsSync(resolvedPath)) {
    console.log(chalk.red(`Error: Path "${resolvedPath}" does not exist.`));
    process.exit(1);
  }

  const spinner = ora(chalk.dim('Scanning files...')).start();

  const isFile = fs.statSync(resolvedPath).isFile();
  const files = isFile ? [resolvedPath] : collectFiles(resolvedPath, extensions);

  if (files.length === 0) {
    spinner.fail(chalk.red('No matching files found.'));
    process.exit(1);
  }

  spinner.text = chalk.dim(`Analyzing ${files.length} files...`);

  const results: FileAnalysis[] = files.map(f => analyzeFile(f));

  spinner.succeed(chalk.green(`Analyzed ${results.length} files`));
  console.log('');

  // JSON output mode
  if (options.json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  // Table output
  const table = new Table({
    head: [
      chalk.cyan('File'),
      chalk.cyan('Lines'),
      chalk.cyan('Fns'),
      chalk.cyan('Loops'),
      chalk.cyan('Complexity'),
      chalk.cyan('Recursion'),
      chalk.cyan('Duplicates'),
    ],
    style: { head: [], border: ['dim'] },
  });

  let totalFunctions = 0;
  let totalLoops = 0;
  let maxComplexity = 0;
  let totalDuplicates = 0;
  let totalLines = 0;

  for (const result of results) {
    const relativePath = path.relative(process.cwd(), result.filePath);
    const shortPath = relativePath.length > 40 ? '...' + relativePath.slice(-37) : relativePath;

    table.push([
      shortPath,
      result.lines,
      result.functions,
      result.loops,
      result.maxComplexity > 15 ? chalk.red(result.maxComplexity) : result.maxComplexity > 8 ? chalk.yellow(result.maxComplexity) : chalk.green(result.maxComplexity),
      result.hasRecursion ? chalk.yellow('Yes') : chalk.dim('No'),
      result.duplicateBlocks > 0 ? chalk.red(result.duplicateBlocks) : chalk.dim('0'),
    ]);

    totalFunctions += result.functions;
    totalLoops += result.loops;
    maxComplexity = Math.max(maxComplexity, result.maxComplexity);
    totalDuplicates += result.duplicateBlocks;
    totalLines += result.lines;
  }

  console.log(table.toString());
  console.log('');

  // Summary
  console.log(chalk.bold('  Summary'));
  console.log(chalk.dim('  ─────────────────────────────────'));
  console.log(`  Files        : ${chalk.white.bold(results.length)}`);
  console.log(`  Total Lines  : ${chalk.white.bold(totalLines)}`);
  console.log(`  Functions    : ${chalk.white.bold(totalFunctions)}`);
  console.log(`  Loops        : ${chalk.white.bold(totalLoops)}`);
  console.log(`  Max Complex. : ${maxComplexity > 15 ? chalk.red.bold(maxComplexity) : chalk.green.bold(maxComplexity)}`);
  console.log(`  Duplicates   : ${totalDuplicates > 0 ? chalk.red.bold(totalDuplicates) : chalk.green.bold(0)}`);
  console.log('');
}
