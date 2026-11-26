import express from "express";
import battleRouter from "./routes/battle.route.js";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST"],
  }),
);

app.use("/battle", battleRouter);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

export default app;
