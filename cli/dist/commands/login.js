"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginCommand = loginCommand;
exports.getConfig = getConfig;
const conf_1 = __importDefault(require("conf"));
const chalk_1 = __importDefault(require("chalk"));
const config = new conf_1.default({ projectName: 'codesense-cli' });
async function loginCommand(options) {
    const apiUrl = options.url || 'http://localhost:5000/api/v1';
    const token = options.token;
    if (!token) {
        console.log(chalk_1.default.red('Error: --token is required.'));
        console.log(chalk_1.default.dim('Usage: codesense login --token <your-jwt-token>'));
        process.exit(1);
    }
    config.set('apiUrl', apiUrl);
    config.set('token', token);
    console.log('');
    console.log(chalk_1.default.green.bold('  Authenticated successfully'));
    console.log(chalk_1.default.dim(`  API URL : ${apiUrl}`));
    console.log(chalk_1.default.dim(`  Token   : ${token.slice(0, 12)}...`));
    console.log('');
}
function getConfig() {
    return {
        apiUrl: config.get('apiUrl') || 'http://localhost:5000/api/v1',
        token: config.get('token') || '',
    };
}
