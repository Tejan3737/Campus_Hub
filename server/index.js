import dotenv from "dotenv";
import { isDbConfigured, testConnection } from "./config/db.js";
import app from "./app.js";

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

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
