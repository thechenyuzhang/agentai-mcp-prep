import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Share a pending connection. Never hand out a client before connect resolves.
let connection = null;

function ensureConnected() {
  if (!connection) {
    connection = connect().catch((error) => {
      connection = null;
      throw error;
    });
  }
  return connection;
}

async function connect() {
  const client = new Client({ name: "chat-client", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [join(__dirname, "mcp-server.js")],
    env: { SERPAPI_KEY: process.env.SERPAPI_KEY || "" },
  });
  try {
    await client.connect(transport);
    return client;
  } catch (error) {
    await transport.close().catch(() => {});
    throw error;
  }
}

const chatMCP = async (query) => {
  const pending = ensureConnected();
  const client = await pending;
  let result;
  try {
    result = await client.callTool({
      name: "search_web",
      arguments: { query, num: 5 },
    });
  } catch (error) {
    if (connection === pending) {
      connection = null;
      await client.close().catch(() => {});
    }
    throw error;
  }
  const searchResults = result.content?.[0]?.text;
  if (result.isError || !searchResults) throw new Error("Search unavailable.");

  const model = new ChatOpenAI({
    model: "gpt-5",
    apiKey: process.env.OPENAI_API_KEY,
  });
  const prompt = PromptTemplate.fromTemplate(
    "Use the search results as reference material to answer the question. " +
    "If they do not address the question, say so.\n\n" +
    "Question: {query}\nSearch results: {searchResults}"
  );
  const response = await model.invoke(await prompt.format({ query, searchResults }));
  return { text: response.content };
};

export default chatMCP;
