import { GoogleGenerativeAI } from '@google/generative-ai';
import { FileAnalysis, AIReview } from '../engine/types';
import { ReviewPrompt } from '../engine/prompts/review.prompt';

/**
 * AIService — Interfaces with Google Gemini to generate automated code reviews.
 */
export class AIService {
  private static genAI: GoogleGenerativeAI | null = null;
  private static readonly PRIMARY_MODEL = 'gemini-flash-latest';
  private static readonly FALLBACK_MODEL = 'gemini-pro-latest';

  private static init() {
    if (this.genAI) return;
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('⚠️  GEMINI_API_KEY not found in environment. AI reviews will be skipped.');
      return;
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  /**
   * Generate an inline comment reply based on a code snippet.
   */
  static async generateCommentReply(codeSnippet: string, userComment: string): Promise<string | null> {
    this.init();
    if (!this.genAI) return null;
    
    try {
      const model = this.genAI.getGenerativeModel({ model: this.PRIMARY_MODEL });
      const prompt = `You are CodeSense AI, a senior software engineer assistant. A user has selected the following code snippet and asked a question or left a comment.
      
Code Context:
\`\`\`
${codeSnippet}
\`\`\`

User Comment/Question:
${userComment}

Provide a helpful, precise, and concise response. Use Markdown formatting. If they ask for optimization, provide it. If they ask for an explanation, explain clearly.`;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      console.error('❌ AI Comment generation failed:', err);
      return null;
    }
  }

  /**
   * Generate a structured code review using Gemini.
   */
  static async generateReview(analysis: FileAnalysis, sourceCode: string): Promise<AIReview | null> {
    this.init();
    if (!this.genAI) return null;

    return this.callGemini(analysis, sourceCode, this.PRIMARY_MODEL);
  }

  /**
   * Internal method to call Gemini with a specific model.
   */
  private static async callGemini(
    analysis: FileAnalysis, 
    sourceCode: string, 
    modelName: string,
    isFallback = false
  ): Promise<AIReview | null> {
    if (!this.genAI) return null;

    try {
      const model = this.genAI.getGenerativeModel({ 
        model: modelName,
        generationConfig: { 
          responseMimeType: 'application/json',
          temperature: 0.2,
        }
      });

      const prompt = ReviewPrompt.build(analysis, sourceCode);
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      
      return JSON.parse(responseText) as AIReview;
    } catch (err: any) {
      const isRateLimit = err.message.includes('429');
      const isNotFound = err.message.includes('404');

      if (!isFallback && (isNotFound || isRateLimit)) {
        const reason = isRateLimit ? 'Rate limited (429)' : 'Not found (404)';
        console.warn(`⚠️  Primary model ${modelName} failed: ${reason}. Trying fallback ${this.FALLBACK_MODEL} in 1s...`);
        
        // Wait 1s to respect retry suggestions for rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return this.callGemini(analysis, sourceCode, this.FALLBACK_MODEL, true);
      }
      
      console.error(`❌ AI Review failed [${modelName}]:`, err.message);
      return null;
    }
  }
}




