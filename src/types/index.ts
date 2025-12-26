export interface IAIService {
  generateCommitMessage(diff: string, context?: CommitContext): Promise<string>;
}

export interface CommitContext {
  files: string[];
  additions: number;
  deletions: number;
}

export type AIProvider = 'claude' | 'openai';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  claudeModel?: string;
  claudeBaseUrl?: string;
  openaiModel?: string;
  openaiBaseUrl?: string;
  maxDiffSize?: number;
  enableLogging?: boolean;
  language?: string;
  customLanguage?: string;
  detailedMessage?: boolean;
}
