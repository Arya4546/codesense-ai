# CodeSense CLI

AST-powered code analysis from your terminal. Detect complexity, duplicate blocks, recursion, and more — without leaving the command line.

## Installation

```bash
npm install -g codesense-cli
```

## Usage

### Analyze a Directory

```bash
codesense analyze ./src --ext ts,js
```

### Analyze a Single File

```bash
codesense analyze ./src/index.ts
```

### JSON Output (for CI Pipelines)

```bash
codesense analyze ./src --json > results.json
```

### Authenticate with CodeSense API

```bash
codesense login --url https://api.codesense.dev/api/v1 --token YOUR_JWT_TOKEN
```

## Output

The CLI generates a color-coded terminal table showing per-file metrics:

| Metric | Description |
|--------|-------------|
| Lines | Total lines of code |
| Fns | Number of function declarations |
| Loops | Loop constructs (for, while, map, forEach, etc.) |
| Complexity | Estimated cyclomatic complexity |
| Recursion | Whether recursive calls are detected |
| Duplicates | Number of duplicate 3-line blocks |

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `-e, --ext <extensions>` | Comma-separated file extensions | `ts,js,tsx,jsx` |
| `--json` | Output as JSON | `false` |

## License

MIT
