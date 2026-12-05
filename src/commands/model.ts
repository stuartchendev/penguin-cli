import select from "@inquirer/select";
import { Command } from "commander";
import { getConfigPath, Provider, saveModel } from "../config/store.js";
import { listModels } from "../llm/client.js";

export function registerModelCommand(program: Command): void {
  program
    .command("model")
    .description("Select and save the default local model")
    .action(async () => {
      try {
        const provider = await select<Provider>({
          message: "Select provider:",
          choices: [
            { name: "LM Studio", value: "lm-studio" },
            { name: "llama.cpp", value: "llama.cpp" },
          ],
        });
        const models = await listModels(provider);

        if (models.length === 0) {
          console.error(`Error: ${provider} returned no available models.`);
          process.exitCode = 1;
          return;
        }

        if (process.env[provider === "lm-studio" ? "LM_STUDIO_MODEL" : "LLAMA_CPP_MODEL"]?.trim()) {
          console.warn(
            "Warning: the provider model environment variable is set and will override the saved selection when penguin run is invoked.",
          );
        }

        let selectedModel: string;
        try {
          selectedModel = await select({
            message: "Select model:",
            choices: models.map((model) => ({ name: model, value: model })),
          });
        } catch (error) {
          if (error instanceof Error && error.name === "ExitPromptError") {
            console.log("Model selection cancelled.");
            return;
          }
          throw error;
        }

        await saveModel(selectedModel, provider);
        console.log(`Saved ${provider} model "${selectedModel}" to ${getConfigPath()}.`);
      } catch (error) {
        console.error(error instanceof Error ? `Error: ${error.message}` : "Error: model selection failed.");
        process.exitCode = 1;
      }
    });
}
