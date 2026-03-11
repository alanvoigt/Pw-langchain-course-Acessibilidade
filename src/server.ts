import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { JSDOM } from "jsdom";
import { z } from "zod";

const server = new McpServer({
  name: "web-page-elements",
  version: "1.0.0",
});

server.tool(
  "get_page_elements",
  { url: z.string().url() }, // Esquema de argumentos (Zod)
  async ({ url }) => {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        return {
          content: [
            {
              type: "text",
              text: `Erro: Falha ao acessar URL (${response.status} ${response.statusText})`,
            },
          ],
          isError: true, // Indica explicitamente o erro ao protocolo
        };
      }

      const html = await response.text();
      const dom = new JSDOM(html);
      const { document } = dom.window;

      const elements = Array.from(document.querySelectorAll("*")).map((el) => {
        const attrs: Record<string, string> = {};
        for (const attr of Array.from(el.attributes)) {
          attrs[attr.name] = attr.value;
        }

        return {
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          classes: el.className || null,
          text: el.textContent?.trim().substring(0, 100) || null, // Limitado para não estourar o contexto
          attributes: attrs,
        };
      });

      const payload = {
        url,
        total: elements.length,
        elements: elements.slice(0, 200), // Proteção contra páginas gigantescas
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(payload, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [{ type: "text", text: `Erro inesperado: ${error.message}` }],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});