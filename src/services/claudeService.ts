import Anthropic from '@anthropic-ai/sdk';
import { IAIService, CommitContext } from '../types';
import { getCommitLanguage, getConfig } from '../utils/config';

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
    const language = getCommitLanguage();
    const config = getConfig();
    const detailedMessage = config.detailedMessage ?? true;
    const prompt = this.buildPrompt(diff, context, language, detailedMessage);

    try {
      const message = await this.client.messages.create({
        model: this.model,
        max_tokens: detailedMessage ? 1000 : 500,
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

  private buildPrompt(diff: string, context?: CommitContext, language: string = 'English', detailedMessage: boolean = true): string {
    const languageInstruction = language === 'English'
      ? ''
      : `\n- Write the commit message in ${language}`;

    if (detailedMessage) {
      return `You are a commit message generator. Analyze the following git diff and generate a DETAILED commit message following the Conventional Commits specification.

CRITICAL REQUIREMENTS:
1. NEVER list file names as bullet points
2. Think about WHAT FEATURE/CAPABILITY was added from a USER/DEVELOPER perspective
3. Each bullet point = ONE complete feature/capability
4. Focus on HIGH-LEVEL functionality, not implementation details
5. Be concise - aim for 3-5 major points maximum

Format:
<type>(<scope>): <brief summary>

<blank line>
<high-level feature descriptions>

Types: feat, fix, docs, style, refactor, test, chore, perf, ci, build, revert

Analysis approach:
1. Read ALL the changes across ALL files
2. Ask: "What new capability does this give to users/developers?"
3. Group related changes into one high-level feature
4. Describe the feature/change in simple terms
5. Omit file names unless critical to understanding

GOOD examples:
feat(auth): implement complete user authentication

- Implement user login and registration with JWT token-based authentication
- Add password encryption and secure session management
- Create authentication state management accessible throughout the app

feat(api): add payment processing capabilities

- Integrate Stripe payment gateway with support for credit cards and digital wallets
- Implement transaction history tracking and receipt generation
- Add refund and dispute handling workflows

BAD examples (too detailed, listing files):
feat(auth): add authentication
- src/Login.tsx: add login form
- src/api.ts: add login API call
- src/types.ts: add User type

BAD examples (too vague):
feat(auth): add authentication
- Add authentication${languageInstruction}

${context ? `Files changed: ${context.files.length} files
Statistics: +${context.additions} -${context.deletions} lines

` : ''}Git diff to analyze:
${diff}

Think: What capabilities/features were added? Describe them at a HIGH LEVEL${language !== 'English' ? ` in ${language}` : ''}:`;
    } else {
      return `You are a commit message generator. Analyze the following git diff and generate a commit message following the Conventional Commits specification.

Format: <type>(<scope>): <description>

Types: feat, fix, docs, style, refactor, test, chore, perf, ci, build, revert

Rules:
1. Use lowercase for type and description
2. Description should be clear and concise (max 72 characters)
3. Focus on WHAT changed and WHY, not HOW
4. Scope is optional but recommended
5. Return ONLY the commit message, no explanations${languageInstruction}

${context ? `Files changed: ${context.files.join(', ')}
+${context.additions} -${context.deletions}

` : ''}Git diff:
${diff}

Generate the commit message${language !== 'English' ? ` in ${language}` : ''}:`;
    }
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
