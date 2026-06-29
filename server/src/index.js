import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import merchantsRouter from "./routes/merchants.js";
import advancesRouter from "./routes/advances.js";
import adminRouter from "./routes/admin.js";
import buyersRouter from "./routes/buyers.js";
import simulateRouter from "./routes/simulate.js";
import webhookRouter from "./webhooks/handler.js";
import { startRevenueReviewJob } from "./jobs/revenueReview.js";
import { startReconciliationJob } from "./jobs/reconciliation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Webhook route uses express.raw() internally — must be registered BEFORE express.json()
app.use(webhookRouter);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", env: process.env.NODE_ENV, ts: new Date().toISOString() });
});

app.use("/merchants", merchantsRouter);
app.use("/advances", advancesRouter);
app.use("/admin", adminRouter);
app.use("/buyers", buyersRouter);
app.use("/simulate", simulateRouter);

// Serve React frontend in production — must come after all API routes
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(__dirname, "../../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.use((err, req, res, next) => {
  console.error(JSON.stringify({ type: "unhandled_error", error: err.message, stack: err.stack }));
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(JSON.stringify({ type: "server_start", port: PORT, env: process.env.NODE_ENV }));
  startRevenueReviewJob();
  startReconciliationJob();
});
