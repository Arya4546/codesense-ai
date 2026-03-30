import { FileAnalysis } from '../types';

/**
 * ReviewPrompt — A highly optimized, token-efficient prompt template.
 * 
 * It uses XML tags to separate instructions, context, and code, 
 * which helps Gemini 1.5 handle long contexts more effectively.
 */
export const ReviewPrompt = {
  
  /**
   * Build the final prompt string.
   */
  build(analysis: FileAnalysis, code: string): string {
    return `
<system_role>
You are a Staff Software Engineer and Static Analysis Expert.
Your goal is to perform a high-impact code review on the provided file.
</system_role>

<context_metrics>
- Filename: ${analysis.filename}
- Language: ${analysis.language}
- Avg Cyclomatic Complexity: ${analysis.metrics.avgComplexity}
- Max Cyclomatic Complexity: ${analysis.metrics.maxComplexity}
- Recursion: ${analysis.metrics.hasRecursion ? 'Yes' : 'None'}
- Duplicate Blocks: ${analysis.metrics.duplicateBlockCount}
- Max Nesting Depth: ${analysis.metrics.maxNestingDepth}
</context_metrics>

<task_instructions>
1. Identify logic bugs, performance leaks, and security vulnerabilities.
2. Focus on areas where our DSA engine detected high complexity or nesting.
3. Provide actionable optimization tips that directly reduce the complexity score.
4. Output MUST be a strictly-formatted JSON object.
</task_instructions>

<output_schema>
{
  "summary": "Concise (2-sentence) professional overview.",
  "issues": [
    { "line": number, "description": "Specific issue", "severity": "low" | "medium" | "high" }
  ],
  "optimizations": [
    { "suggestion": "Clear refactor tip", "benefitedMetric": "Metric name" }
  ]
}
</output_schema>

<source_code>
\`\`\`${analysis.language}
${code}
\`\`\`
</source_code>
`.trim();
  }
};
