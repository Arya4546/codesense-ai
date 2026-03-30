# CodeSense AI — VS Code Extension

Analyze your code for complexity, duplicates, and recursion directly inside VS Code.

## Features

- **Analyze Current File** — Run `CodeSense: Analyze Current File` from the Command Palette (`Ctrl+Shift+P`).
- **Local Analysis** — No API required. The extension runs a lightweight AST-style analysis locally.
- **Output Panel** — Results are displayed in a dedicated VS Code output channel with clear formatting.

## Configuration

| Setting | Description | Default |
|---------|-------------|---------|
| `codesense.apiUrl` | CodeSense API base URL | `http://localhost:5000/api/v1` |
| `codesense.apiToken` | JWT token for API authentication | *(empty)* |

## Usage

1. Open any TypeScript or JavaScript file.
2. Press `Ctrl+Shift+P` and type **"CodeSense: Analyze Current File"**.
3. View results in the **CodeSense AI** output panel.

## Development

```bash
cd vscode-extension
npm install
npm run compile
```

Press `F5` in VS Code to launch the Extension Development Host for testing.

## License

MIT
