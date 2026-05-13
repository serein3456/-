// src/services/llmService.ts

import { callQwenAPI } from '../utils/llmClient';
import {
  generateStepsPrompt,
  questionPrompt,
  buildIntegralRangePrompt,
  normalizeRangeAnalysisResult,
  detectCopiedBoundsPattern,
  type IntegralContext,
} from '../utils/promptTemplates';
import type {
  TeachingCard,
  IntegralRangeAnalysisResult,
} from '../store/types';
import { sampleTeachingCards } from '../data/sampleTeachingCards';
import { buildRangeAnalysisFallback, normalizeVariableOrder } from '../utils/integralAnalysis';

function extractJSON(text: string): string {
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (codeBlockMatch?.[1]) return codeBlockMatch[1].trim();
  return extractFirstCompleteJson(text);
}

function extractFirstCompleteJson(text: string): string {
  const startIndex = text.search(/[\[{]/);
  if (startIndex === -1) throw new Error('未找到 JSON 内容。');
  let inString = false;
  let escaped = false;
  let depth = 0;
  let started = false;
  let jsonStart = -1;
  let jsonEnd = -1;
  const openChar = text[startIndex];
  const closeChar = openChar === '{' ? '}' : ']';
  for (let i = startIndex; i < text.length; i += 1) {
    const char = text[i];
    if (!started) {
      if (char === '{' || char === '[') {
        started = true;
        jsonStart = i;
        depth = 1;
      }
      continue;
    }
    if (escaped) { escaped = false; continue; }
    if (char === '\\') { escaped = true; continue; }
    if (char === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (char === openChar) depth += 1;
    else if (char === closeChar) { depth -= 1; if (depth === 0) { jsonEnd = i; break; } }
  }
  if (jsonStart === -1 || jsonEnd === -1) throw new Error('未找到完整 JSON 对象。');
  return text.slice(jsonStart, jsonEnd + 1).trim();
}

function parseLLMJson<T>(text: string, sourceLabel: string): T {
  const jsonText = extractJSON(text);
  try {
    return JSON.parse(jsonText) as T;
  } catch (error) {
    console.error(`[${sourceLabel}] JSON 解析失败，原始返回如下：`, text);
    console.error(`[${sourceLabel}] 解析片段如下：`, jsonText);
    throw new Error('AI 返回格式不是合法 JSON，已使用本地兜底结果');
  }
}

function getZhipuConfig() {
  const apiKey = import.meta.env.VITE_ZHIPU_API_KEY as string | undefined;
  const baseUrl = (import.meta.env.VITE_ZHIPU_BASE_URL as string | undefined) || 'https://open.bigmodel.cn/api/paas/v4';
  const model = (import.meta.env.VITE_ZHIPU_MODEL as string | undefined) || 'glm-4-flash';
  if (!apiKey) throw new Error('缺少智谱 API Key，请在 .env 中配置 VITE_ZHIPU_API_KEY。');
  return { apiKey, baseUrl, model };
}

async function callZhipuAPI(prompt: string): Promise<string> {
  const { apiKey, baseUrl, model } = getZhipuConfig();
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: 0.2, max_tokens: 4096 }),
    });
  } catch {
    throw new Error('智谱 API 网络请求失败，请检查网络连接后重试。');
  }
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    if (response.status === 401 || response.status === 403) throw new Error('智谱 API Key 无效或权限不足。');
    if (response.status === 429) throw new Error('智谱 API 调用频率过高或额度不足。');
    throw new Error(`智谱 API 请求失败：${response.status} ${response.statusText}${errorText ? ` - ${errorText}` : ''}`);
  }
  const data = await response.json().catch(() => { throw new Error('智谱 API 返回了无法解析的 JSON。'); });
  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') throw new Error('智谱 API 返回内容为空。');
  return text;
}

function validateCard(card: any, index: number): TeachingCard {
  return {
    type: card.type || 'core', method: card.method === 'section' ? 'section' : 'projection', title: card.title || `步骤 ${index + 1}`, text: card.text || '', formula: card.formula || '', highlight3D: Array.isArray(card.highlight3D) ? card.highlight3D : [], meta: card.meta,
  };
}

export async function generateTeachingSteps(context: IntegralContext): Promise<TeachingCard[]> {
  const messages = generateStepsPrompt(context);
  try {
    const response = await callQwenAPI(messages, { temperature: 0.5, maxTokens: 3000 });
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

export async function askQuestion(question: string, context: IntegralContext): Promise<string> {
  const messages = questionPrompt(question, context);
  try {
    return await callQwenAPI(messages, { temperature: 0.7, maxTokens: 1000 });
  } catch (error) {
    console.error('[LLM] 提问失败:', error);
    return '抱歉，AI 回答生成失败，请稍后重试。';
  }
}

function hasCopiedBoundsPattern(ranges: { variable: string; lower: string; upper: string }[], variableOrder: string[]) {
  return detectCopiedBoundsPattern(ranges, variableOrder);
}

function parseProjectionLineFields(range: any, innerAxis: string, variableOrder: string[]) {
  const fixedVariables = Array.isArray(range?.fixedVariables) ? range.fixedVariables.filter((v: any) => v === 'x' || v === 'y' || v === 'z') : [];
  const lineDirection = typeof range?.lineDirection === 'string' ? range.lineDirection : '';
  const entrySurface = typeof range?.entrySurface === 'string' ? range.entrySurface : '';
  const exitSurface = typeof range?.exitSurface === 'string' ? range.exitSurface : '';
  const explanation = typeof range?.explanation === 'string' ? range.explanation : '';
  const variable = typeof range?.variable === 'string' ? range.variable : '';
  const variableMatches = innerAxis ? variable === innerAxis : false;
  const hasBounds = typeof range?.lower === 'string' && typeof range?.upper === 'string' && range.lower !== '缺失' && range.upper !== '缺失' && range.lower !== '' && range.upper !== '';
  const expectedFixed = variableOrder.filter((v) => v !== innerAxis);
  const fixedMatches = fixedVariables.length === 2 && expectedFixed.every((v) => fixedVariables.includes(v as any));
  return { fixedVariables, lineDirection, entrySurface, exitSurface, explanation, variable, variableMatches, hasBounds, fixedMatches };
}

export async function analyzeIntegralRange(regionDescription: string, integrationOrder: string): Promise<IntegralRangeAnalysisResult> {
  const fallback = buildRangeAnalysisFallback(regionDescription, integrationOrder);
  const messages = buildIntegralRangePrompt(regionDescription, integrationOrder);
  const normalizedOrder = normalizeVariableOrder(integrationOrder.replace(/\s+/g, '').split(''));
  try {
    const prompt = messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
    console.log('[Zhipu] analyzeIntegralRange input', { regionDescription, integrationOrder, normalizedOrder, prompt });
    const text = await callZhipuAPI(prompt);
    console.log('[Zhipu] analyzeIntegralRange raw response', text);
    const json = parseLLMJson<Record<string, unknown>>(text, 'Zhipu');
    console.log('[Zhipu] AI raw projection order', Array.isArray((json as any)?.projectionMethod?.ranges) ? (json as any).projectionMethod.ranges.map((r: any) => r?.variable) : []);
    console.log('[Zhipu] AI raw section order', Array.isArray((json as any)?.sectionMethod?.ranges) ? (json as any).sectionMethod.ranges.map((r: any) => r?.variable) : []);
    const normalized = normalizeRangeAnalysisResult(json, fallback, normalizedOrder);
    const projectionCopied = hasCopiedBoundsPattern(normalized.projectionMethod.ranges, normalizedOrder);
    const sectionCopied = hasCopiedBoundsPattern(normalized.sectionMethod.ranges, normalizedOrder);
    console.log('[Zhipu] final projection order', normalized.projectionMethod.ranges.map((r) => r.variable));
    console.log('[Zhipu] final section order', normalized.sectionMethod.ranges.map((r) => r.variable));
    console.log('[Zhipu] copied bounds pattern', { projectionCopied, sectionCopied });
    const innerAxis = normalizedOrder[0] || '';
    const firstRange = normalized.projectionMethod.ranges[0];
    const { fixedVariables, lineDirection, entrySurface, exitSurface, variable, variableMatches, hasBounds, fixedMatches } = parseProjectionLineFields(firstRange, innerAxis, normalizedOrder);
    const hasSurfacePattern = Boolean(entrySurface && exitSurface);
    if (!innerAxis || !variableMatches || !hasBounds) {
      console.warn('[Zhipu] 投影法内层范围信息不完整，继续使用可用结果', { innerAxis, variable, lower: firstRange?.lower, upper: firstRange?.upper });
      normalized.warnings = [...(normalized.warnings || []), '投影法内层范围信息不完整，已尝试自动修复。'];
    }
    if (fixedVariables.length !== 2 || !fixedMatches || !hasSurfacePattern) {
      console.warn('[Zhipu] 投影法结构化穿线信息不足，已自动补全解释', { fixedVariables, lineDirection, entrySurface, exitSurface, variable });
      const lower = typeof firstRange?.lower === 'string' && firstRange.lower ? firstRange.lower : '不确定';
      const upper = typeof firstRange?.upper === 'string' && firstRange.upper ? firstRange.upper : '不确定';
      const fixedText = fixedVariables.length ? fixedVariables.join(',') : normalizedOrder.filter((v) => v !== innerAxis).join(',');
      const directionText = lineDirection || `沿 ${innerAxis} 轴从负方向向正方向穿过区域`;
      const entryText = entrySurface || `${innerAxis} = ${lower}`;
      const exitText = exitSurface || `${innerAxis} = ${upper}`;
      normalized.projectionMethod.ranges[0] = {
        ...firstRange,
        fixedVariables: fixedVariables.length ? fixedVariables : normalizedOrder.filter((v) => v !== innerAxis),
        lineDirection: directionText,
        entrySurface: entryText,
        exitSurface: exitText,
        explanation: firstRange?.explanation || `固定 ${fixedText}，${directionText}，进入区域遇到 ${entryText}，离开区域遇到 ${exitText}，因此 ${innerAxis} 的范围为 ${lower} 到 ${upper}。`,
      };
    }
    if (projectionCopied && sectionCopied) {
      console.warn('[Zhipu] AI 返回结果疑似仅交换变量名与上下限，未真正重建积分区域。');
      normalized.warnings = [...(normalized.warnings || []), 'AI 返回结果疑似仅交换变量名与上下限，已继续展示但请复核。'];
    }
    return normalized;
  } catch (error) {
    console.error('[Zhipu] 三重积分范围分析失败:', error);
    if (error instanceof Error) {
      const msg = error.message;
      if (msg.includes('缺少智谱 API Key') || msg.includes('智谱 API Key 无效或权限不足') || msg.includes('智谱 API 调用频率过高或额度不足')) throw error;
      if (msg.includes('AI 返回格式不是合法 JSON')) throw error;
      if (msg.includes('AI 返回结果疑似仅交换变量名与上下限')) throw error;
      if (msg.includes('投影法结果未按穿线法说明内层边界') || msg.includes('投影法解释中缺少固定外层变量的说明')) throw error;
    }
    return fallback;
  }
}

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
