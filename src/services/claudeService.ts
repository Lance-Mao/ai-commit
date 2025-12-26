import Anthropic from '@anthropic-ai/sdk';
import { IAIService, CommitContext } from '../types';

export class ClaudeService implements IAIService {
  private client: Anthropic;
  private model: string;

  constructor(apiKey: string, model: string = 'claude-3-5-sonnet-20241022', baseURL?: string) {
    const clientConfig: any = {
      apiKey: apiKey,
    };

    if (baseURL) {
      clientConfig.baseURL = baseURL;
    }

    this.client = new Anthropic(clientConfig);
    this.model = model;
  }

  async generateCommitMessage(diff: string, context?: CommitContext): Promise<string> {
    const prompt = this.buildPrompt(diff, context);

    try {
      const message = await this.client.messages.create({
        model: this.model,
        max_tokens: 500,
        temperature: 0.3,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return this.parseCommitMessage(content.text);
      }
      throw new Error('Unexpected response format');
    } catch (error: any) {
      throw new Error(`Claude API error: ${error.message}`);
    }
  }

  private buildPrompt(diff: string, context?: CommitContext): string {
    return `You are a commit message generator. Analyze the following git diff and generate a commit message following the Conventional Commits specification.

Format: <type>(<scope>): <description>

Types: feat, fix, docs, style, refactor, test, chore, perf, ci, build, revert

Rules:
1. Use lowercase for type and description
2. Description should be clear and concise (max 72 characters)
3. Focus on WHAT changed and WHY, not HOW
4. Scope is optional but recommended
5. Return ONLY the commit message, no explanations

${context ? `Files changed: ${context.files.join(', ')}
+${context.additions} -${context.deletions}

` : ''}Git diff:
${diff}

Generate the commit message:`;
  }

  private parseCommitMessage(response: string): string {
    return response
      .trim()
      .replace(/^```.*\n/, '')
      .replace(/\n```$/, '')
      .replace(/^["']|["']$/g, '')
      .trim();
  }
}
