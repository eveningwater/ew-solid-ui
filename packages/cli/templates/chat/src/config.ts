/**
 * 模型接入配置。
 * - 填入 OpenRouter（或任意 OpenAI 兼容接口）的 Key 后走真实模型；
 * - Key 留空时使用本地演示回复，方便先跑起来看界面。
 * 也可以在页面右上角的「设置」里临时填写，存在浏览器 localStorage 中。
 */
export const API_KEY = ''

export const MODEL = 'nvidia/nemotron-3-ultra-550b-a55b:free'

export const BASE_URL = 'https://openrouter.ai/api/v1/chat/completions'