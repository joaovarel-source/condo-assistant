import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { storagePut } from "../storage";
import { sdk } from "./sdk";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // Upload de ficheiros (para importação manual de documentos)
  app.post("/api/upload", async (req, res) => {
    try {
      // Verificar autenticação
      const user = await sdk.authenticateRequest(req);
      if (!user) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const contentType = req.headers["content-type"] || "";
      if (!contentType.includes("application/json")) {
        res.status(400).json({ error: "Content-Type deve ser application/json com base64 data" });
        return;
      }

      const { fileName, mimeType, data } = req.body;
      if (!fileName || !mimeType || !data) {
        res.status(400).json({ error: "fileName, mimeType e data (base64) são obrigatórios" });
        return;
      }

      // Converter base64 para Buffer
      const buffer = Buffer.from(data, "base64");

      // Gerar chave única para o ficheiro
      const randomSuffix = Math.random().toString(36).substring(2, 10);
      const fileKey = `uploads/${user.id}/${randomSuffix}-${fileName}`;

      // Upload para S3
      const { url } = await storagePut(fileKey, buffer, mimeType);

      res.json({ url, fileKey, fileName, mimeType });
    } catch (error: any) {
      console.error("[Upload] Erro:", error);
      res.status(500).json({ error: error.message || "Erro no upload" });
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
