import OpenAI from 'openai';
import { IAIService, CommitContext } from '../types';
import { getCommitLanguage, getConfig } from '../utils/config';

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
    const language = getCommitLanguage();
    const config = getConfig();
    const detailedMessage = config.detailedMessage ?? true;
    const prompt = this.buildPrompt(diff, context, language, detailedMessage);

    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: detailedMessage
              ? `You are a commit message generator that follows Conventional Commits specification. Generate DETAILED commit messages with a title and body listing all changes. Return only the commit message without explanations.${language !== 'English' ? ` Generate the commit message in ${language}.` : ''}`
              : `You are a commit message generator that follows Conventional Commits specification. Return only the commit message without explanations.${language !== 'English' ? ` Generate the commit message in ${language}.` : ''}`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: detailedMessage ? 800 : 200,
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

  private buildPrompt(diff: string, context?: CommitContext, language: string = 'English', detailedMessage: boolean = true): string {
    const languageInstruction = language === 'English'
      ? ''
      : `\n\nIMPORTANT: Write the commit message in ${language}.`;

    if (detailedMessage) {
      return `Analyze this git diff and generate a DETAILED Conventional Commits format message.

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

Analysis approach:
- Read ALL changes across ALL files
- Ask: "What new capability does this give to users/developers?"
- Group related changes into one high-level feature
- Describe the feature in simple terms
- Omit file names unless critical

GOOD examples:
feat(auth): implement complete user authentication

- Implement user login and registration with JWT token-based authentication
- Add password encryption and secure session management
- Create authentication state management accessible throughout the app

feat(api): add payment processing capabilities

- Integrate Stripe payment gateway with support for credit cards and digital wallets
- Implement transaction history tracking and receipt generation
- Add refund and dispute handling workflows

BAD examples (DO NOT do this - too detailed):
feat(auth): add authentication
- src/Login.tsx: add login form
- src/api.ts: add login API call

BAD examples (DO NOT do this - too vague):
feat(auth): add authentication
- Add authentication

${context ? `Files changed: ${context.files.length} files
Statistics: +${context.additions} -${context.deletions} lines

` : ''}Diff:
${diff}${languageInstruction}

Think: What capabilities were added? Describe at HIGH LEVEL:`;
    } else {
      return `Analyze this git diff and generate a Conventional Commits format message:

Format: <type>(<scope>): <description>

${context ? `Files: ${context.files.join(', ')} (+${context.additions} -${context.deletions})

` : ''}Diff:
${diff}${languageInstruction}`;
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
