# Agent AI · One question, two sources

A document and a web search can produce different answers to the same question. This teaching app lets a reader compare them side by side. The React client labels each answer by source, and the Express server sends one trimmed question through two paths.

## Walk through a comparison

Imagine a public PDF describing version 1 of a product. Ask which file formats the product accepts. Compare the PDF answer with the web answer. A discrepancy might reflect a newer release, a missed paragraph, or a model error. Look up the passage and the release information before deciding which claim to use.

- **Document path.** [chat.js](server/chat.js) loads the last uploaded PDF or a bundled default, splits it into 500-character chunks with zero overlap and builds an in-memory vector store for each question. Retrieved text goes into a prompt that asks the model to acknowledge missing information.
- **Web path.** [chat-mcp.js](server/chat-mcp.js) connects to a [local MCP server](server/mcp-server.js) over standard I/O. It requests five search results from SerpAPI, then passes the question and result text to a model.

The [comparison handler](server/compare.js) returns `ragAnswer` and `mcpAnswer`. If either path fails, the interface reports the error instead of rendering two blank answers.

## Offline check

```sh
node --test server/compare.test.js
```

The tests use local stand-ins to verify question handling, source separation and failures. They work without npm installation, PDFs, credentials or API calls.

## Development setup

Use a recent Node.js release supported by the locked packages. Install the client and server separately with `npm ci` and `npm ci --prefix server`. The client rendering tests run with `npm test -- --watchAll=false`.

For a live comparison, configure `OPENAI_API_KEY` and `SERPAPI_KEY` in a private server environment. Then `npm run dev` starts the client at `http://localhost:3000` and the server at `http://localhost:5001`. Questions, PDF text and web content may be sent to external providers. Live calls can incur charges.

## Boundaries

This is a single-user local demo. The server remembers one document path across all callers and leaves uploads on disk. MIME filtering alone cannot validate file contents. Use only public documents you are allowed to share. Questions travel in a GET query and may appear in logs. The UI presents generated answers without source-level verification, and a new question reprocesses the PDF.
