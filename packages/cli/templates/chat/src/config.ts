/**
 * 模型接入配置。
 * - 填入 OpenRouter（或任意 OpenAI 兼容接口）的 Key 后走真实模型；
 * - Key 留空时使用本地演示回复，方便先跑起来看界面。
 * 也可以在页面右上角的「设置」里临时填写，存在浏览器 localStorage 中。
 */
export const API_KEY = ''

export const BASE_URL = 'https://openrouter.ai/api/v1/chat/completions'

/** 可选免费模型（:free 后缀 = token 费为 0，仍需免费的 OpenRouter Key） */
export interface ModelOption {
  /** OpenRouter 实际 model id */
  id: string
  /** 下拉框展示名 */
  label: string
  /** 一句话说明 */
  desc: string
}

export const MODELS: ModelOption[] = [
  {
    id: 'nvidia/nemotron-3.5-lightning:free',
    label: 'Nemotron 3.5 Lightning',
    desc: 'NVIDIA 小规格推理模型，速度最快、中文好',
  },
  {
    id: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    label: 'Nemotron 3 Ultra 550B',
    desc: 'NVIDIA 旗舰推理大模型，最强但稍慢，100 万上下文',
  },
  {
    id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    label: 'Nemotron 3 Nano 30B',
    desc: 'NVIDIA 小型推理模型，兼顾效果和速度',
  },
  {
    id: 'minimax/minimax-m3.1-flash:free',
    label: 'MiniMax M3.1 Flash',
    desc: 'MiniMax 极速模型，中文表现好',
  },
  {
    id: 'poolside/laguna-xs-2.1:free',
    label: 'Laguna XS 2.1',
    desc: 'Poolside 超小极速模型，秒级响应',
  },
  {
    id: 'recursive/flint-v1.0:free',
    label: 'Flint v1.0',
    desc: 'Recursive 轻量对话模型',
  },
  {
    id: 'cohere/north-mini-code:free',
    label: 'North Mini Code',
    desc: 'Cohere 代码模型，适合编程问答',
  },
  {
    id: 'xiongchen-agi/xing4.0-29b-a4b:free',
    label: '星辰 4.0 29B',
    desc: '星辰 AGI 29B 开源模型',
  },
]

/** 默认模型（下拉框默认选中） */
export const MODEL = MODELS[0].id