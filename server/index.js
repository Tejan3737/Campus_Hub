import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import apiRouter from "./routes/api.js";
import { isDbConfigured, testConnection } from "./config/db.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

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

app.listen(PORT, async () => {
  console.log(`Campus Hub API listening on http://localhost:${PORT}`);
  if (isDbConfigured()) {
    try {
      const info = await testConnection();
      console.log(`Connected to Aiven MySQL (version ${info.version})`);
    } catch (error) {
      console.warn("Could not connect to MySQL on startup:", error.message);
    }
  } else {
    console.warn(
      "Aiven MySQL credentials not found in .env yet. Copy .env.example to .env and run npm run db:setup.",
    );
  }
});
