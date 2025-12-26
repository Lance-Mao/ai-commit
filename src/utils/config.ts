import * as vscode from 'vscode';
import { AIProvider, AIConfig } from '../types';

export function getConfig(): AIConfig {
  const config = vscode.workspace.getConfiguration('aiCommit');

  const provider = config.get<AIProvider>('provider', 'claude');

  let apiKey: string;
  if (provider === 'claude') {
    apiKey = config.get<string>('claudeApiKey', '');
  } else {
    apiKey = config.get<string>('openaiApiKey', '');
  }

  return {
    provider,
    apiKey,
    claudeModel: config.get<string>('claudeModel', 'claude-3-5-sonnet-20241022'),
    claudeBaseUrl: config.get<string>('claudeBaseUrl', ''),
    openaiModel: config.get<string>('openaiModel', 'gpt-4-turbo-preview'),
    openaiBaseUrl: config.get<string>('openaiBaseUrl', ''),
    maxDiffSize: config.get<number>('maxDiffSize', 50000),
    enableLogging: config.get<boolean>('enableLogging', false),
    language: config.get<string>('language', 'English'),
    customLanguage: config.get<string>('customLanguage', ''),
    detailedMessage: config.get<boolean>('detailedMessage', true)
  };
}

export function validateConfig(): { valid: boolean; error?: string } {
  const config = getConfig();

  if (!config.apiKey) {
    return {
      valid: false,
      error: `Please configure API Key for ${config.provider} in settings`
    };
  }

  return { valid: true };
}

export function getCommitLanguage(): string {
  const config = getConfig();
  const language = config.language || 'English';

  if (language === 'Custom') {
    return config.customLanguage || 'English';
  }

  return language;
}
