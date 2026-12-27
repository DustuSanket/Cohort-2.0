import express from "express";
import morgan from "morgan";
import "dotenv/config";

const app = express();

app.use(morgan("dev"));
app.use(express.json());

app.get("/api/ai/healthz", (req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
