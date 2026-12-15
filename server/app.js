import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", apiRouter);

app.use((err, _req, res, next) => {
  console.error("API Error:", err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

export default app;
