import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

/** Returns the Vite plugin that stores browser development data in the repo. */
function workspaceJsonPlugin(): Plugin {
  const workspaceDirectory = resolve(process.cwd(), ".workspace-data");
  const workspaceFile = resolve(workspaceDirectory, "workspace.json");

  /** Sends a JSON response from the development workspace endpoint. */
  function sendJson(
    response: import("node:http").ServerResponse,
    status: number,
    value: unknown,
  ) {
    response.statusCode = status;
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify(value));
  }

  /** Reads the request body sent by the browser development adapter. */
  async function readRequestBody(
    request: import("node:http").IncomingMessage,
  ): Promise<string> {
    const chunks: Buffer[] = [];
    for await (const chunk of request) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks).toString("utf8");
  }

  return {
    name: "workspace-json-storage",
    configureServer(server) {
      server.middlewares.use("/api/workspace", async (request, response) => {
        try {
          if (request.method === "GET") {
            try {
              const contents = await readFile(workspaceFile, "utf8");
              sendJson(response, 200, JSON.parse(contents));
            } catch (error) {
              if ((error as NodeJS.ErrnoException).code === "ENOENT") {
                sendJson(response, 200, null);
                return;
              }
              throw error;
            }
            return;
          }

          if (request.method === "PUT") {
            const contents = await readRequestBody(request);
            JSON.parse(contents);
            await mkdir(workspaceDirectory, { recursive: true });
            await writeFile(workspaceFile, `${contents}\n`, "utf8");
            sendJson(response, 200, { saved: true });
            return;
          }

          response.statusCode = 405;
          response.setHeader("Allow", "GET, PUT");
          response.end();
        } catch (error) {
          sendJson(response, 500, {
            error:
              error instanceof Error
                ? error.message
                : "Workspace storage failed.",
          });
        }
      });
    },
  };
}

/** Configures Vite and the repo-local JSON development workspace adapter. */
export default defineConfig({
  plugins: [workspaceJsonPlugin()],
  server: {
    port: 1420,
    strictPort: true,
  },
});
