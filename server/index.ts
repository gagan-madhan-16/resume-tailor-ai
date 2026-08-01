import express from "express";
import helmet from "helmet";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createApiRouter } from "./app";

const app = express();
const port = Number(process.env.PORT || 3000);
const currentDirectory = dirname(fileURLToPath(import.meta.url));
const clientDirectory = resolve(currentDirectory, "../client");

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
  referrerPolicy: { policy: "no-referrer" },
}));
app.use("/api", createApiRouter());
app.use(express.static(clientDirectory, { index: false, etag: true, maxAge: "1h" }));
app.use((request, response, next) => {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  response.setHeader("Cache-Control", "no-store");
  response.sendFile(resolve(clientDirectory, "index.html"));
});

app.listen(port, () => {
  process.stdout.write(`Resumint is running on http://localhost:${port}\n`);
});
