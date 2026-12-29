// The cover lab, its save address and the animation comparison belong to `astro dev`.
import { readFile, writeFile } from "node:fs/promises";

const saved = new URL("./saved-covers.json", import.meta.url);
const read = () => readFile(saved, "utf8").then(JSON.parse, () => []);

export default function coverLab() {
  return {
    name: "cover-lab",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (command === "dev") injectRoute({ pattern: "/lab/covers", entrypoint: "./lab/covers.astro" });
        if (command === "dev") injectRoute({ pattern: "/proto/animation", entrypoint: "./lab/relay/Relay.astro" });
      },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use("/lab-saved-covers", async (request, response) => {
          const reply = (status, body) => {
            response.writeHead(status, { "content-type": "application/json" });
            response.end(JSON.stringify(body));
          };
          if (request.method === "GET") return reply(200, await read());
          // Asking for JSON stops another website's form from writing here.
          if (request.method !== "POST" || !request.headers["content-type"]?.startsWith("application/json")) return reply(405, { error: "Send JSON" });
          let body = "";
          for await (const chunk of request) {
            body += chunk;
            if (body.length > 20_000) return reply(413, { error: "Too large" });
          }
          try {
            const config = JSON.parse(body);
            if (!["ring", "wave"].includes(config.mode) || !Number.isInteger(config.seed)) throw new Error();
            const all = [...await read(), config];
            await writeFile(saved, JSON.stringify(all, null, 2) + "\n");
            reply(200, all);
          } catch {
            reply(400, { error: "Not a cover" });
          }
        });
      },
    },
  };
}
