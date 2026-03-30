import Conf from 'conf';
import chalk from 'chalk';

const config = new Conf({ projectName: 'codesense-cli' });

interface LoginOptions {
  url?: string;
  token?: string;
}

export async function loginCommand(options: LoginOptions) {
  const apiUrl = options.url || 'http://localhost:5000/api/v1';
  const token = options.token;

  if (!token) {
    console.log(chalk.red('Error: --token is required.'));
    console.log(chalk.dim('Usage: codesense login --token <your-jwt-token>'));
    process.exit(1);
  }

  config.set('apiUrl', apiUrl);
  config.set('token', token);

  console.log('');
  console.log(chalk.green.bold('  Authenticated successfully'));
  console.log(chalk.dim(`  API URL : ${apiUrl}`));
  console.log(chalk.dim(`  Token   : ${token.slice(0, 12)}...`));
  console.log('');
}

export function getConfig() {
  return {
    apiUrl: (config.get('apiUrl') as string) || 'http://localhost:5000/api/v1',
    token: (config.get('token') as string) || '',
  };
}
