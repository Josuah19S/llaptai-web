// Tipos compartidos del contrato con llaptai-backend.

export type TranslateRequest = {
  text: string;
  src: "spa_Latn" | "jqr_Latn";
  tgt: "spa_Latn" | "jqr_Latn";
};

export type TranslateResponse = {
  translation: string;
  src: string;
  tgt: string;
  latency_ms: number;
};

export type GenerateRequest = { lemma: string; pos?: string };

export type GenerateResponse = {
  example: string;
  lemma: string;
  latency_ms: number;
};

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ChatRequest = {
  messages: ChatMessage[];
  model?: string;
  locale?: string;
};

export type ChatResponse = {
  reply: string;
  model: string;
  tool_calls?: unknown;
  latency_ms: number;
};

export type DictionaryRequest = {
  query: string;
  pos?: string;
  mode?: "exact" | "fuzzy";
  direction?: string;
};

export type DictionaryEntry = {
  id: string;
  jqr: string;
  esp: string;
  pos: string;
};

export type DictionaryResponse = {
  results: DictionaryEntry[];
  total: number;
};

export type FeedbackRequest = {
  endpoint: "translate" | "generate";
  source_text: string;
  system_output: string;
  error_type: "ortografia" | "sufijacion" | "vocabulario" | "sentido";
  suggested?: string;
  notes?: string;
};

export type FeedbackResponse = { feedback_id: string; stored: boolean };

export type ModelsResponse = { models: string[]; default: string };

export type LanguagesResponse = { pairs: [string, string][] };

export type HealthResponse = {
  status: string;
  model_loaded: boolean;
  llm_configured: boolean;
};

export type Session = {
  id: string;
  title: string;
  model: string;
  createdAt: number;
  updatedAt: number;
  messages: { role: "user" | "assistant"; content: string; ts: number }[];
};

// Entrada del historial de traducciones recientes (localStorage).
export type HistoryEntry = {
  id: string;
  text: string;
  src: "spa_Latn" | "jqr_Latn";
  tgt: "spa_Latn" | "jqr_Latn";
  translation: string;
  ts: number;
};
