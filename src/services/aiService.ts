import { IAIService } from '../types';
import { ClaudeService } from './claudeService';
import { OpenAIService } from './openaiService';
import { getConfig } from '../utils/config';

export class AIServiceFactory {
  static create(): IAIService {
    const config = getConfig();
    const provider = config.provider;
    const apiKey = config.apiKey;

    if (!apiKey) {
      throw new Error(`API Key not configured for ${provider}`);
    }

    switch (provider) {
      case 'claude':
        return new ClaudeService(apiKey, config.claudeModel, config.claudeBaseUrl);
      case 'openai':
        return new OpenAIService(apiKey, config.openaiModel, config.openaiBaseUrl);
      default:
        throw new Error(`Unsupported AI provider: ${provider}`);
    }
  }
}
