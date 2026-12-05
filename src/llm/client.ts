import OpenAI from "openai";
import { Provider, readConfig, readSavedModel } from "../config/store.js";

export const DEFAULT_BASE_URLS: Record<Provider, string> = {
  "lm-studio": "http://localhost:1249/v1",
  "llama.cpp": "http://localhost:8080/v1",
};

class LlmClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LlmClientError";
  }
}

async function getProvider(): Promise<Provider> {
  const environmentProvider = process.env.PENGUIN_PROVIDER?.trim();
  if (isProvider(environmentProvider)) return environmentProvider;

  const config = await readConfig();
  return config.provider && isProvider(config.provider) ? config.provider : "lm-studio";
}

async function getRuntime(selectedProvider?: Provider): Promise<{ provider: Provider; baseURL: string; model?: string }> {
  const provider = selectedProvider || (await getProvider());
  const config = await readConfig();
  const prefix = provider === "lm-studio" ? "LM_STUDIO" : "LLAMA_CPP";
  const environmentModel = process.env[`${prefix}_MODEL`]?.trim();
  const configuredModel = await readSavedModel(provider);
  const environmentBaseURL = process.env[`${prefix}_BASE_URL`]?.trim();
  const configuredBaseURL = config[`${prefix}_BASE_URL` as "LM_STUDIO_BASE_URL" | "LLAMA_CPP_BASE_URL"];

  return {
    provider,
    baseURL: environmentBaseURL || configuredBaseURL?.trim() || DEFAULT_BASE_URLS[provider],
    model: environmentModel || configuredModel,
  };
}

function createClient(baseURL: string): OpenAI {
  return new OpenAI({ apiKey: "local", baseURL });
}

async function withLlmError<T>(runtime: { provider: Provider; baseURL: string }, operation: () => Promise<T>): Promise<T> {

  try {
    return await operation();
  } catch (error) {
    if (error instanceof LlmClientError) throw error;

    const message = error instanceof Error ? error.message : "Unknown API error";
    if (error instanceof Error && (error.name === "APIConnectionError" || /connection error|ECONNREFUSED|fetch failed/i.test(message))) {
      throw new LlmClientError(
        `Unable to reach ${runtime.provider} at ${runtime.baseURL}. Make sure its local server is running.`,
      );
    }

    throw new LlmClientError(`${runtime.provider} API request failed: ${message}`);
  }
}

export async function completePrompt(prompt: string): Promise<string> {
  const runtime = await getRuntime();
  if (!runtime.model) {
    throw new LlmClientError(
      `No ${runtime.provider} model is configured. Run "penguin model" or set the provider's model environment variable.`,
    );
  }
  const model = runtime.model;
  const client = createClient(runtime.baseURL);

  return withLlmError(runtime, async () => {
    const response = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      stream: false,
    });
    const content = response.choices[0]?.message?.content;

    if (!content) throw new LlmClientError(`${runtime.provider} returned an empty response.`);
    return content;
  });
}

export async function listModels(provider?: Provider): Promise<string[]> {
  const runtime = await getRuntime(provider);
  const client = createClient(runtime.baseURL);
  const response = await withLlmError(runtime, () => client.models.list());
  return response.data.map((model) => model.id);
}

function isProvider(value: unknown): value is Provider {
  return value === "lm-studio" || value === "llama.cpp";
}
