import express from "express";
import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const app = express();
app.use(express.json());

const API_BASE = process.env.FREE_FIRE_API_BASE;
const API_KEY = process.env.FREE_FIRE_API_KEY;

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "freefire-mcp-server" });
});

function createMcpServer() {
  const server = new McpServer({
    name: "freefire-player-tools",
    version: "1.0.0"
  });

  async function callProvider(path, params) {
    if (!API_BASE || !API_KEY) {
      throw new Error("Thiếu FREE_FIRE_API_BASE hoặc FREE_FIRE_API_KEY trong biến môi trường máy chủ.");
    }

    const url = new URL(path, API_BASE.endsWith("/") ? API_BASE : API_BASE + "/");
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(url, {
      headers: { "x-api-key": API_KEY, "accept": "application/json" }
    });

    const body = await response.text();
    if (!response.ok) {
      throw new Error(`API nhà cung cấp trả lỗi HTTP ${response.status}: ${body.slice(0, 500)}`);
    }

    try {
      return JSON.parse(body);
    } catch {
      throw new Error("API nhà cung cấp không trả về JSON hợp lệ.");
    }
  }

  const inputSchema = {
    uid: z.string().min(1).describe("UID người chơi Free Fire"),
    region: z.string().default("sg").describe("Mã khu vực, ví dụ sg")
  };

  server.tool(
    "get_player_profile",
    "Tra cứu hồ sơ người chơi Free Fire. Kết quả phụ thuộc API nhà cung cấp.",
    inputSchema,
    async ({ uid, region }) => {
      const data = await callProvider("info", { uid, region });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_player_stats",
    "Tra cứu thống kê người chơi Free Fire. Kết quả phụ thuộc API nhà cung cấp.",
    inputSchema,
    async ({ uid, region }) => {
      const data = await callProvider("stats", { uid, region });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_player_ban_status",
    "Kiểm tra trạng thái ban nếu API nhà cung cấp hỗ trợ endpoint này.",
    inputSchema,
    async ({ uid, region }) => {
      const data = await callProvider("bancheck", { uid, region });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  return server;
}

app.post("/mcp", async (req, res) => {
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  res.on("close", () => {
    transport.close();
    server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request failed:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "MCP request failed" });
    }
  }
});

app.get("/mcp", (_req, res) => {
  res.status(405).set("Allow", "POST").send("Use POST for MCP requests.");
});

app.delete("/mcp", (_req, res) => {
  res.status(405).send("Stateless MCP endpoint.");
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Free Fire MCP server listening on ${port}`);
});
