# Agent AI · Which answer applies to my version?

> Can I import a text file?

Imagine running version 1 of an application. Its handbook says “PDF only.” A web result announces “TXT imports available in version 2.” Both statements could be accurate, yet following the newer advice would fail today.

This teaching app puts answers to one question side by side. For the fictional example above, I would check two details before accepting either answer.

| Source | What to check in the original |
| --- | --- |
| Uploaded handbook | Find the supported formats table and confirm the handbook version. |
| Web search | Open the release announcement and check when TXT support first appeared. |

The interface labels the source of each answer. The reader still has to open the originals and verify the claims.

## What changes between the two answers

The React client sends one question to Express. Both paths receive the same trimmed text.

- **Document path.** [chat.js](server/chat.js) loads the last uploaded PDF or a bundled default, splits it into 500-character chunks with zero overlap and builds an in-memory vector store for each question. Retrieved text goes into a prompt that asks the model to acknowledge missing information.
- **Web path.** [chat-mcp.js](server/chat-mcp.js) connects to a [local MCP server](server/mcp-server.js) over standard I/O. It requests five search results from SerpAPI, then passes the question and result text to a model.

The [comparison handler](server/compare.js) returns `ragAnswer` and `mcpAnswer`. If either path fails, the interface reports the error instead of rendering two blank answers.

## Boundaries

This is a single-user local demo. The server remembers one document path across all callers and leaves uploads on disk. MIME filtering alone cannot validate file contents. Use only public documents you are allowed to share. Questions travel in a GET query and may appear in logs. Each new question reprocesses the PDF.

<details>
<summary>Check both paths with local stand-ins or run the full comparison</summary>

## Offline check

```sh
node --test server/compare.test.js
```

The tests use local stand-ins to verify question handling, source separation and failures. They work without npm installation, PDFs, credentials or API calls.

## Development setup

Use a recent Node.js release supported by the locked packages. Install the client and server separately with `npm ci` and `npm ci --prefix server`. The client rendering tests run with `npm test -- --watchAll=false`.

For a live comparison, configure `OPENAI_API_KEY` and `SERPAPI_KEY` in a private server environment. Then `npm run dev` starts the client at `http://localhost:3000` and the server at `http://localhost:5001`. Questions, PDF text and web content may be sent to external providers. Live calls can incur charges.

</details>
