#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { analyzeCommand } from './commands/analyze';
import { loginCommand } from './commands/login';

const program = new Command();

program
  .name('codesense')
  .description(chalk.bold('CodeSense AI') + ' — AST-powered code analysis from your terminal')
  .version('1.0.0');

program
  .command('login')
  .description('Authenticate with the CodeSense AI API')
  .option('-u, --url <url>', 'API base URL', 'http://localhost:5000/api/v1')
  .option('-t, --token <token>', 'API token (JWT)')
  .action(loginCommand);

program
  .command('analyze')
  .description('Analyze local files for complexity, duplicates, and code quality')
  .argument('[path]', 'File or directory to analyze', '.')
  .option('-e, --ext <extensions>', 'File extensions to include (comma-separated)', 'ts,js,tsx,jsx')
  .option('--json', 'Output results as JSON')
  .action(analyzeCommand);

program.parse(process.argv);
