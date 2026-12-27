import ZAI from "z-ai-web-dev-sdk";

// On a host without a .z-ai-config file, read the AI provider from env vars.
export async function createZAI(): Promise<Awaited<ReturnType<typeof ZAI.create>>> {
  const { ZAI_BASE_URL: baseUrl, ZAI_API_KEY: apiKey } = process.env;
  if (!baseUrl || !apiKey) return ZAI.create();
  const Client = ZAI as unknown as new (config: object) => Awaited<ReturnType<typeof ZAI.create>>;
  const client = new Client({ baseUrl, apiKey });
  const create = client.chat.completions.create;
  const model = process.env.ZAI_MODEL;
  if (model) client.chat.completions.create = (body) => create({ model, ...body });
  return client;
}
