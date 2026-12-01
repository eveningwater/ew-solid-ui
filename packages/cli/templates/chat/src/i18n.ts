export type ChatLang = 'zh' | 'en'

export interface ChatPrompt {
  key: string
  label: string
}

export interface ChatText {
  title: string
  subtitle: string
  newChat: string
  newChatTitle: string
  history: string
  clearHistory: string
  confirmClear: string
  clearSuccess: string
  rename: string
  renameTitle: string
  renameSuccess: string
  delete: string
  confirmDelete: string
  deleteSuccess: string
  save: string
  cancel: string
  confirm: string
  welcomeTitle: string
  welcomeDesc: string
  prompts: ChatPrompt[]
  placeholder: string
  disclaimer: string
  regenerate: string
  export: string
  exportEmpty: string
  settings: string
  settingsTitle: string
  apiKey: string
  apiKeyHint: string
  model: string
  modelHint: string
  baseUrl: string
  saveSuccess: string
  demo: string
  connected: string
  errorMessage: string
  theme: string
  me: string
  assistant: string
  demoReply: (question: string) => string
}

export const CHAT_TEXT: Record<ChatLang, ChatText> = {
  zh: {
    title: 'ew 在线对话',
    subtitle: '由 ew-solid-ui 的 AI 组件拼装',
    newChat: '新建对话',
    newChatTitle: '新对话',
    history: '历史对话',
    clearHistory: '清空历史',
    confirmClear: '确定清空全部对话历史？该操作不可恢复。',
    clearSuccess: '历史已清空',
    rename: '重命名',
    renameTitle: '重命名对话',
    renameSuccess: '已重命名',
    delete: '删除',
    confirmDelete: '确定删除这条对话？',
    deleteSuccess: '已删除',
    save: '保存',
    cancel: '取消',
    confirm: '确定',
    welcomeTitle: '你好，我是 ew-solid-ui 的 AI 助手',
    welcomeDesc:
      '可以问我组件的用法、主题定制、表格与表单方案，也可以随便聊聊。下面是几个可以点击的问题。',
    prompts: [
      { key: '用一句话解释 Solid 的细粒度响应式', label: '解释 Solid 响应式' },
      { key: '帮我把这段 JSON 转成 TypeScript 类型', label: 'JSON 转 TS 类型' },
      { key: '写一个 debounce 函数，并解释每一行为什么这么写', label: '手写 debounce' },
      { key: '给这个组件库再想三个更好的名字，并说明理由', label: '给组件库起名' },
    ],
    placeholder: '输入问题，Enter 发送，Shift + Enter 换行',
    disclaimer: '内容由 AI 生成，请自行甄别',
    regenerate: '重新生成',
    export: '导出对话',
    exportEmpty: '当前没有可导出的内容',
    settings: '设置',
    settingsTitle: '模型设置',
    apiKey: 'API Key',
    apiKeyHint: '只保存在当前浏览器的 localStorage，不会上传到任何第三方服务。',
    model: '模型',
    modelHint: '以下都是 OpenRouter 免费模型（:free），注册一个免费 Key 就能用。',
    baseUrl: '接口地址',
    saveSuccess: '设置已保存',
    demo: '演示模式',
    connected: '已连接',
    errorMessage: '请求失败：',
    theme: '切换主题',
    me: '我',
    assistant: 'AI 助手',
    demoReply: question => `> 现在是**本地演示模式**：没有配置 API Key，所以这条回复是代码内置的。

接入真实模型只需要三步：

1. 打开 [openrouter.ai/keys](https://openrouter.ai/keys) 申请一个免费 Key（也可以换成任意 OpenAI 兼容接口）
2. 点右上角的钥匙图标，把 Key 与模型名填进去并保存
3. 重新发送问题，就能看到真实模型的流式回答

你刚才问的是：**${question}**

这个页面的会话列表、气泡、输入框与欢迎页，全部由 ew-solid-ui 的 \`Conversations\`、\`BubbleList\`、\`Sender\`、\`Welcome\`、\`Prompts\` 拼装，对话状态机是 headless 的 \`createChat\`。`,
  },
  en: {
    title: 'ew AI chat',
    subtitle: 'Built with the AI components of ew-solid-ui',
    newChat: 'New chat',
    newChatTitle: 'New chat',
    history: 'History',
    clearHistory: 'Clear history',
    confirmClear: 'Clear all conversations? This cannot be undone.',
    clearSuccess: 'History cleared',
    rename: 'Rename',
    renameTitle: 'Rename conversation',
    renameSuccess: 'Renamed',
    delete: 'Delete',
    confirmDelete: 'Delete this conversation?',
    deleteSuccess: 'Deleted',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    welcomeTitle: 'Hi, I am the ew-solid-ui AI assistant',
    welcomeDesc:
      'Ask me about component APIs, theming, table and form patterns — or anything else. Here are a few questions to start with.',
    prompts: [
      { key: 'Explain fine-grained reactivity in Solid in one sentence', label: 'Explain Solid reactivity' },
      { key: 'Turn this JSON snippet into TypeScript types', label: 'JSON to TypeScript' },
      { key: 'Write a debounce function and explain each line', label: 'Write a debounce' },
      { key: 'Suggest three better names for this component library', label: 'Name this library' },
    ],
    placeholder: 'Type a message. Enter to send, Shift + Enter for a new line',
    disclaimer: 'AI-generated content, verify before use',
    regenerate: 'Regenerate',
    export: 'Export chat',
    exportEmpty: 'Nothing to export yet',
    settings: 'Settings',
    settingsTitle: 'Model settings',
    apiKey: 'API key',
    apiKeyHint: 'Stored in localStorage of this browser only; never uploaded anywhere else.',
    model: 'Model',
    modelHint: 'All of these are free on OpenRouter (:free); a free key is enough.',
    baseUrl: 'Endpoint',
    saveSuccess: 'Settings saved',
    demo: 'Demo mode',
    connected: 'Connected',
    errorMessage: 'Request failed: ',
    theme: 'Toggle theme',
    me: 'Me',
    assistant: 'Assistant',
    demoReply: question => `> This is the **local demo mode**: no API key is configured, so this reply is hard-coded.

Three steps to a real model:

1. Grab a free key at [openrouter.ai/keys](https://openrouter.ai/keys) (any OpenAI-compatible endpoint works too)
2. Click the key icon in the top right, fill in the key and model, then save
3. Send the question again to get a streamed answer from the real model

Your question was: **${question}**

The conversation list, bubbles, composer and welcome screen are all assembled from ew-solid-ui's \`Conversations\`, \`BubbleList\`, \`Sender\`, \`Welcome\` and \`Prompts\`, with the headless \`createChat\` state machine.`,
  },
}