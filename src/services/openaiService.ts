import OpenAI from 'openai';
import { IAIService, CommitContext } from '../types';

export class OpenAIService implements IAIService {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string = 'gpt-4-turbo-preview', baseURL?: string) {
    const clientConfig: any = {
      apiKey: apiKey,
    };

    if (baseURL) {
      clientConfig.baseURL = baseURL;
    }

    this.client = new OpenAI(clientConfig);
    this.model = model;
  }

  async generateCommitMessage(diff: string, context?: CommitContext): Promise<string> {
    const prompt = this.buildPrompt(diff, context);

    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are a commit message generator that follows Conventional Commits specification. Return only the commit message without explanations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.3,
      });

      const message = completion.choices[0]?.message?.content;
      if (!message) {
        throw new Error('No response from OpenAI');
      }

      return this.parseCommitMessage(message);
    } catch (error: any) {
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  private buildPrompt(diff: string, context?: CommitContext): string {
    return `Analyze this git diff and generate a Conventional Commits format message:

Format: <type>(<scope>): <description>

${context ? `Files: ${context.files.join(', ')} (+${context.additions} -${context.deletions})

` : ''}Diff:
${diff}`;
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
