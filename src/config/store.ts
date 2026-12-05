import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export type PenguinConfig = {
  provider?: Provider;
  LM_STUDIO_MODEL?: string;
  LLAMA_CPP_MODEL?: string;
  LM_STUDIO_BASE_URL?: string;
  LLAMA_CPP_BASE_URL?: string;
};

export type Provider = "lm-studio" | "llama.cpp";
// Path: ~/.config/penguin-cli/config.json
const configRoot = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config");
const configPath = path.join(configRoot, "penguin-cli", "config.json");

export function getConfigPath(): string {
  return configPath;
}

export async function readConfig(): Promise<PenguinConfig> {
  let contents: string;

  try {
    contents = await readFile(configPath, "utf8");
  } catch (error) {
    if (isMissingFile(error)) return {};
    throw new Error(`Unable to read Penguin config at ${configPath}.`);
  }

  let config: PenguinConfig;
  try {
    config = JSON.parse(contents) as PenguinConfig;
  } catch {
    throw new Error(`Penguin config at ${configPath} is not valid JSON.`);
  }

  return config;
}

export async function readSavedModel(provider: Provider = "lm-studio"): Promise<string | undefined> {
  const config = await readConfig();
  const value = provider === "lm-studio" ? config.LM_STUDIO_MODEL : config.LLAMA_CPP_MODEL;

  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function saveModel(model: string, provider: Provider = "lm-studio"): Promise<void> {
  let config: PenguinConfig = {};

  try {
    config = JSON.parse(await readFile(configPath, "utf8")) as PenguinConfig;
  } catch (error) {
    if (!isMissingFile(error)) throw new Error(`Unable to read Penguin config at ${configPath}.`);
  }

  if (provider === "lm-studio") config.LM_STUDIO_MODEL = model;
  else config.LLAMA_CPP_MODEL = model;
  config.provider = provider;
  const temporaryPath = `${configPath}.${process.pid}.tmp`;

  try {
    await mkdir(path.dirname(configPath), { recursive: true });
    await writeFile(temporaryPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    await rename(temporaryPath, configPath);
  } catch {
    throw new Error(`Unable to save Penguin config at ${configPath}.`);
  } finally {
    await unlink(temporaryPath).catch(() => undefined);
  }
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}
