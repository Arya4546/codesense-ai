#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const analyze_1 = require("./commands/analyze");
const login_1 = require("./commands/login");
const program = new commander_1.Command();
program
    .name('codesense')
    .description(chalk_1.default.bold('CodeSense AI') + ' — AST-powered code analysis from your terminal')
    .version('1.0.0');
program
    .command('login')
    .description('Authenticate with the CodeSense AI API')
    .option('-u, --url <url>', 'API base URL', 'http://localhost:5000/api/v1')
    .option('-t, --token <token>', 'API token (JWT)')
    .action(login_1.loginCommand);
program
    .command('analyze')
    .description('Analyze local files for complexity, duplicates, and code quality')
    .argument('[path]', 'File or directory to analyze', '.')
    .option('-e, --ext <extensions>', 'File extensions to include (comma-separated)', 'ts,js,tsx,jsx')
    .option('--json', 'Output results as JSON')
    .action(analyze_1.analyzeCommand);
program.parse(process.argv);
