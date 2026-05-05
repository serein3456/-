// src/utils/llmClient.ts

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface CallOptions {
  temperature?: number;
  maxTokens?: number;
}

const QWEN_API_KEY = import.meta.env.VITE_QWEN_API_KEY;
const QWEN_BASE_URL = import.meta.env.VITE_QWEN_BASE_URL;
const QWEN_MODEL = import.meta.env.VITE_QWEN_MODEL || 'qwen-plus';

export type { Message, CallOptions };

/**
 * 调用千问 API（DashScope OpenAI 兼容模式）
 */
export async function callQwenAPI(
  messages: Message[],
  options?: CallOptions
): Promise<string> {
  if (!QWEN_API_KEY || !QWEN_BASE_URL) {
    throw new Error('缺少 API 配置：请设置 VITE_QWEN_API_KEY 和 VITE_QWEN_BASE_URL 环境变量');
  }

  const response = await fetch(`${QWEN_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${QWEN_API_KEY}`,
    },
    body: JSON.stringify({
      model: QWEN_MODEL,
      messages,
      temperature: options?.temperature ?? 0.5,
      max_tokens: options?.maxTokens ?? 2000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`API Error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}
