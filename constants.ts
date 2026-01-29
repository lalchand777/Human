export const DEFAULT_MODEL = 'deepseek/deepseek-r1:free';

export const INITIAL_SETTINGS = {
  apiKey: '',
  model: DEFAULT_MODEL,
};

export const STORAGE_KEYS = {
  SETTINGS: 'universal_ai_settings',
  HISTORY: 'universal_ai_history',
  CURRENT_SESSION_ID: 'universal_ai_current_session_id',
};

// Placeholder for when markdown needs a code block style
export const CODE_BLOCK_STYLE = "bg-gray-100 p-4 rounded-md font-mono text-sm overflow-x-auto my-2";
export const INLINE_CODE_STYLE = "bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-pink-600";