// Cliente HTTP tipado contra llaptai-backend. Sin dependencias: fetch nativo.
// La API key es pública por diseño (rate limit del backend); nunca admin keys aquí.

import type {
  ChatRequest,
  ChatResponse,
  DictionaryRequest,
  DictionaryResponse,
  FeedbackRequest,
  FeedbackResponse,
  GenerateRequest,
  GenerateResponse,
  HealthResponse,
  LanguagesResponse,
  ModelsResponse,
  TranslateRequest,
  TranslateResponse,
} from "@/types";

// Solo uso interno (ver nota de seguridad en la cabecera del archivo).
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
const API_KEY = process.env.NEXT_PUBLIC_APP_API_KEY ?? "";

// El LLM puede tardar; estas rutas usan un timeout más holgado.
const LLM_TIMEOUT_MS = 30000;

export class ApiError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

// fetch con header X-API-Key, timeout por AbortController y errores tipados.
async function request<T>(path: string, init: RequestInit = {}, timeoutMs = 15000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("X-API-Key", API_KEY);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers, signal: controller.signal });
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === "AbortError";
    throw new ApiError(
      timedOut ? "TIMEOUT" : "NETWORK",
      timedOut ? "La solicitud tardó demasiado." : "No se pudo conectar con el servidor.",
      0,
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let body: unknown;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = undefined;
    }
  }

  if (!res.ok) {
    const errorBody = body as { error?: { code?: string; message?: string; details?: unknown } };
    if (errorBody?.error?.code) {
      throw new ApiError(
        errorBody.error.code,
        errorBody.error.message ?? "Error del servidor.",
        res.status,
        errorBody.error.details,
      );
    }
    throw new ApiError("HTTP_ERROR", `Error ${res.status}.`, res.status);
  }

  return body as T;
}

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/health", { method: "GET" });
}

export function getLanguages(): Promise<LanguagesResponse> {
  return request<LanguagesResponse>("/languages", { method: "GET" });
}

export function getModels(): Promise<ModelsResponse> {
  return request<ModelsResponse>("/models", { method: "GET" });
}

export function postTranslate(req: TranslateRequest): Promise<TranslateResponse> {
  return request<TranslateResponse>("/translate", { method: "POST", body: JSON.stringify(req) });
}

export function postGenerate(req: GenerateRequest): Promise<GenerateResponse> {
  return request<GenerateResponse>(
    "/generate",
    { method: "POST", body: JSON.stringify(req) },
    LLM_TIMEOUT_MS,
  );
}

export function postChat(req: ChatRequest): Promise<ChatResponse> {
  return request<ChatResponse>(
    "/chat",
    { method: "POST", body: JSON.stringify(req) },
    LLM_TIMEOUT_MS,
  );
}

export function postDictionary(req: DictionaryRequest): Promise<DictionaryResponse> {
  return request<DictionaryResponse>("/dictionary", {
    method: "POST",
    body: JSON.stringify(req),
  });
}

export function postFeedback(req: FeedbackRequest): Promise<FeedbackResponse> {
  return request<FeedbackResponse>("/feedback", { method: "POST", body: JSON.stringify(req) });
}
