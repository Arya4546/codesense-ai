"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
function activate(context) {
    console.log('[CodeSense AI] Extension activated');
    const analyzeCommand = vscode.commands.registerCommand('codesense.analyzeFile', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('CodeSense: No active file to analyze.');
            return;
        }
        const config = vscode.workspace.getConfiguration('codesense');
        const apiUrl = config.get('apiUrl') || 'http://localhost:5000/api/v1';
        const apiToken = config.get('apiToken') || '';
        const document = editor.document;
        const fileName = document.fileName;
        const content = document.getText();
        // Show progress
        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: 'CodeSense AI: Analyzing file...',
            cancellable: false,
        }, async () => {
            try {
                // Local lightweight analysis (no API call needed)
                const analysis = analyzeLocally(content, fileName);
                // Create output channel and display results
                const outputChannel = vscode.window.createOutputChannel('CodeSense AI');
                outputChannel.clear();
                outputChannel.appendLine('=== CodeSense AI Analysis ===');
                outputChannel.appendLine('');
                outputChannel.appendLine(`File      : ${fileName}`);
                outputChannel.appendLine(`Lines     : ${analysis.lines}`);
                outputChannel.appendLine(`Functions : ${analysis.functions}`);
                outputChannel.appendLine(`Loops     : ${analysis.loops}`);
                outputChannel.appendLine(`Complexity: ${analysis.complexity}`);
                outputChannel.appendLine(`Recursion : ${analysis.hasRecursion ? 'Detected' : 'None'}`);
                outputChannel.appendLine(`Duplicates: ${analysis.duplicates}`);
                outputChannel.appendLine('');
                if (analysis.complexity > 15) {
                    outputChannel.appendLine('[WARNING] High cyclomatic complexity detected. Consider refactoring.');
                }
                else {
                    outputChannel.appendLine('[OK] Code quality looks good.');
                }
                outputChannel.show();
                vscode.window.showInformationMessage(`CodeSense: Analysis complete (complexity: ${analysis.complexity})`);
            }
            catch (error) {
                vscode.window.showErrorMessage(`CodeSense: Analysis failed — ${error.message}`);
            }
        });
    });
    context.subscriptions.push(analyzeCommand);
}
/**
 * Local lightweight pattern-based analysis (mirrors the CLI engine).
 */
function analyzeLocally(content, fileName) {
    const lines = content.split('\n');
    const funcMatches = content.match(/\b(function\s+\w+|=>\s*{|\w+\s*\([^)]*\)\s*{)/g);
    const functions = funcMatches ? funcMatches.length : 0;
    const loopMatches = content.match(/\b(for\s*\(|while\s*\(|do\s*{|\.forEach\(|\.map\(|\.reduce\(|\.filter\()/g);
    const loops = loopMatches ? loopMatches.length : 0;
    const complexityTokens = content.match(/\b(if|else if|switch|case|for|while|catch)\b|\&\&|\|\||\?[^:]/g);
    const complexity = complexityTokens ? complexityTokens.length : 0;
    const funcNames = content.match(/function\s+(\w+)/g)?.map(m => m.replace('function ', '')) || [];
    const hasRecursion = funcNames.some(name => {
        const regex = new RegExp(`\\b${name}\\s*\\(`, 'g');
        const matches = content.match(regex);
        return matches && matches.length > 1;
    });
    let duplicates = 0;
    const lineGroups = {};
    for (let i = 0; i < lines.length - 2; i++) {
        const block = lines.slice(i, i + 3).map(l => l.trim()).join('|');
        if (block.replace(/\|/g, '').length > 10) {
            lineGroups[block] = (lineGroups[block] || 0) + 1;
        }
    }
    duplicates = Object.values(lineGroups).filter(count => count > 1).length;
    return { lines: lines.length, functions, loops, complexity, hasRecursion, duplicates };
}
function deactivate() {
    console.log('[CodeSense AI] Extension deactivated');
}
