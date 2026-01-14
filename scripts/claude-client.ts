import Anthropic from '@anthropic-ai/sdk';

const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';
const DEFAULT_MAX_TOKENS = 4096;
const DEFAULT_TEMPERATURE = 1.0;

interface MessageOptions {
  readonly model?: string;
  readonly maxTokens?: number;
  readonly temperature?: number;
}

/**
 * Claude APIクライアント
 */
export class ClaudeClient {
  private readonly client: Anthropic;

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey ?? process.env.ANTHROPIC_API_KEY,
    });
  }

  async sendMessage(prompt: string, options: MessageOptions = {}): Promise<string> {
    const {
      model = DEFAULT_MODEL,
      maxTokens = DEFAULT_MAX_TOKENS,
      temperature = DEFAULT_TEMPERATURE,
    } = options;

    const response = await this.client.messages.create({
      model,
      max_tokens: maxTokens,
      temperature,
      messages: [{ role: 'user', content: prompt }],
    });

    const firstContent = response.content[0];
    if (!firstContent) {
      throw new Error('Empty response from Claude API');
    }

    return this.extractTextContent(firstContent);
  }

  private extractTextContent(content: Anthropic.ContentBlock): string {
    if (content.type === 'text') {
      return content.text;
    }
    throw new Error(`Unexpected response type: ${content.type}`);
  }
}
