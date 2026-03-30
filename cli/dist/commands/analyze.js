"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeCommand = analyzeCommand;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const cli_table3_1 = __importDefault(require("cli-table3"));
/**
 * Recursively collects files matching the given extensions.
 */
function collectFiles(dir, extensions) {
    const results = [];
    const entries = fs_1.default.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path_1.default.join(dir, entry.name);
        // Skip common non-source directories
        if (entry.isDirectory()) {
            if (['node_modules', '.git', 'dist', 'build', '.next', 'coverage'].includes(entry.name))
                continue;
            results.push(...collectFiles(fullPath, extensions));
        }
        else if (entry.isFile()) {
            const ext = path_1.default.extname(entry.name).slice(1);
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
function analyzeFile(filePath) {
    const content = fs_1.default.readFileSync(filePath, 'utf-8');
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
    const lineGroups = {};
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
async function analyzeCommand(targetPath, options) {
    const extensions = options.ext.split(',').map(e => e.trim());
    const resolvedPath = path_1.default.resolve(targetPath);
    if (!fs_1.default.existsSync(resolvedPath)) {
        console.log(chalk_1.default.red(`Error: Path "${resolvedPath}" does not exist.`));
        process.exit(1);
    }
    const spinner = (0, ora_1.default)(chalk_1.default.dim('Scanning files...')).start();
    const isFile = fs_1.default.statSync(resolvedPath).isFile();
    const files = isFile ? [resolvedPath] : collectFiles(resolvedPath, extensions);
    if (files.length === 0) {
        spinner.fail(chalk_1.default.red('No matching files found.'));
        process.exit(1);
    }
    spinner.text = chalk_1.default.dim(`Analyzing ${files.length} files...`);
    const results = files.map(f => analyzeFile(f));
    spinner.succeed(chalk_1.default.green(`Analyzed ${results.length} files`));
    console.log('');
    // JSON output mode
    if (options.json) {
        console.log(JSON.stringify(results, null, 2));
        return;
    }
    // Table output
    const table = new cli_table3_1.default({
        head: [
            chalk_1.default.cyan('File'),
            chalk_1.default.cyan('Lines'),
            chalk_1.default.cyan('Fns'),
            chalk_1.default.cyan('Loops'),
            chalk_1.default.cyan('Complexity'),
            chalk_1.default.cyan('Recursion'),
            chalk_1.default.cyan('Duplicates'),
        ],
        style: { head: [], border: ['dim'] },
    });
    let totalFunctions = 0;
    let totalLoops = 0;
    let maxComplexity = 0;
    let totalDuplicates = 0;
    let totalLines = 0;
    for (const result of results) {
        const relativePath = path_1.default.relative(process.cwd(), result.filePath);
        const shortPath = relativePath.length > 40 ? '...' + relativePath.slice(-37) : relativePath;
        table.push([
            shortPath,
            result.lines,
            result.functions,
            result.loops,
            result.maxComplexity > 15 ? chalk_1.default.red(result.maxComplexity) : result.maxComplexity > 8 ? chalk_1.default.yellow(result.maxComplexity) : chalk_1.default.green(result.maxComplexity),
            result.hasRecursion ? chalk_1.default.yellow('Yes') : chalk_1.default.dim('No'),
            result.duplicateBlocks > 0 ? chalk_1.default.red(result.duplicateBlocks) : chalk_1.default.dim('0'),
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
    console.log(chalk_1.default.bold('  Summary'));
    console.log(chalk_1.default.dim('  ─────────────────────────────────'));
    console.log(`  Files        : ${chalk_1.default.white.bold(results.length)}`);
    console.log(`  Total Lines  : ${chalk_1.default.white.bold(totalLines)}`);
    console.log(`  Functions    : ${chalk_1.default.white.bold(totalFunctions)}`);
    console.log(`  Loops        : ${chalk_1.default.white.bold(totalLoops)}`);
    console.log(`  Max Complex. : ${maxComplexity > 15 ? chalk_1.default.red.bold(maxComplexity) : chalk_1.default.green.bold(maxComplexity)}`);
    console.log(`  Duplicates   : ${totalDuplicates > 0 ? chalk_1.default.red.bold(totalDuplicates) : chalk_1.default.green.bold(0)}`);
    console.log('');
}
