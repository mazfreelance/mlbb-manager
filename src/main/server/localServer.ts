import { createServer } from "node:http";
import type { IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import type { ApiMethod, ApiPath, ApiRequest } from "../../shared/api";
import { handleApiRoute } from "./routes";

export interface LocalServerHandle {
  baseUrl: string;
  close: () => Promise<void>;
}

const serverHost = "127.0.0.1";

function isSupportedMethod(method: string): method is ApiMethod {
  return method === "GET" || method === "POST";
}

function parseJsonBody(rawBody: string): unknown {
  if (!rawBody.trim()) return undefined;
  return JSON.parse(rawBody);
}

async function readRequestBody(
  request: IncomingMessage
): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    if (typeof chunk === "string") {
      chunks.push(Buffer.from(chunk));
    } else {
      chunks.push(chunk);
    }
  }

  const rawBody = Buffer.concat(chunks).toString("utf8");
  return parseJsonBody(rawBody);
}

export async function startLocalServer(): Promise<LocalServerHandle> {
  const server = createServer(async (request, response) => {
    try {
      const method = request.method ?? "GET";
      const url = new URL(request.url ?? "/", `http://${serverHost}`);
      const path = url.pathname as ApiPath;

      if (!isSupportedMethod(method)) {
        response.writeHead(405, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: `Unsupported method: ${method}` }));
        return;
      }

      const body = method === "POST" ? await readRequestBody(request) : undefined;
      const result = await handleApiRoute({ method, path, body } satisfies ApiRequest);

      response.writeHead(result.status, { "Content-Type": "application/json" });
      response.end(JSON.stringify(result.data));
    } catch (error) {
      response.writeHead(500, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: (error as Error).message }));
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.on("error", reject);
    server.listen(0, serverHost, () => resolve());
  });

  const address = server.address() as AddressInfo;
  const baseUrl = `http://${serverHost}:${address.port}`;

  return {
    baseUrl,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      })
  };
}
