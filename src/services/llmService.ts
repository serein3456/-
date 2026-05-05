// src/services/llmService.ts

import { callQwenAPI } from '../utils/llmClient';
import {
  generateStepsPrompt,
  questionPrompt,
  type IntegralContext,
} from '../utils/promptTemplates';
import type { TeachingCard } from '../store/types';
import { sampleTeachingCards } from '../data/sampleTeachingCards';

/**
 * 从 LLM 响应中提取 JSON 数组
 * 处理 LLM 可能返回 markdown 代码块包裹的情况
 */
function extractJSON(text: string): string {
  // 尝试提取 ```json ... ``` 中的内容
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  // 尝试提取 [ ... ] 数组
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    return arrayMatch[0];
  }
  return text.trim();
}

/**
 * 验证并规范化教学卡片数据
 */
function validateCard(card: any, index: number): TeachingCard {
  return {
    type: card.type || 'core',
    title: card.title || `步骤 ${index + 1}`,
    text: card.text || '',
    formula: card.formula || '',
    highlight3D: Array.isArray(card.highlight3D) ? card.highlight3D : [],
  };
}

/**
 * 调用 LLM 生成教学步骤
 */
export async function generateTeachingSteps(
  context: IntegralContext
): Promise<TeachingCard[]> {
  const messages = generateStepsPrompt(context);

  try {
    const response = await callQwenAPI(messages, {
      temperature: 0.5,
      maxTokens: 3000,
    });

    const jsonStr = extractJSON(response);
    const steps = JSON.parse(jsonStr);

    if (!Array.isArray(steps) || steps.length === 0) {
      console.warn('[LLM] 返回数据不是有效数组，使用备用文案');
      return sampleTeachingCards;
    }

    return steps.map((step: any, i: number) => validateCard(step, i));
  } catch (error) {
    console.error('[LLM] 生成教学步骤失败:', error);
    return sampleTeachingCards;
  }
}

/**
 * 学生提问
 */
export async function askQuestion(
  question: string,
  context: IntegralContext
): Promise<string> {
  const messages = questionPrompt(question, context);

  try {
    return await callQwenAPI(messages, {
      temperature: 0.7,
      maxTokens: 1000,
    });
  } catch (error) {
    console.error('[LLM] 提问失败:', error);
    return '抱歉，AI 回答生成失败，请稍后重试。';
  }
}

/**
 * 构建积分上下文（从 Zustand store 数据转换）
 */
export function buildIntegralContext(raw: {
  rawInput: string;
  variables: string[];
  limits: {
    outer: { lower: string; upper: string };
    middle: { lower: string; upper: string };
    inner: { lower: string; upper: string };
  };
  boundaryEquations: string[];
  variableOrder: string[];
}): IntegralContext {
  return {
    originalIntegral: raw.rawInput,
    variables: raw.variables,
    limits: raw.limits,
    boundaryEquations: raw.boundaryEquations,
    targetOrder: raw.variableOrder,
  };
}
