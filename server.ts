import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));

const HISTORY_FILE = path.join(__dirname, "history.json");

// Helper to read history
const readHistory = () => {
  if (!fs.existsSync(HISTORY_FILE)) {
    return [];
  }
  try {
    const data = fs.readFileSync(HISTORY_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading history:", error);
    return [];
  }
};

// Helper to write history
const writeHistory = (data: any) => {
  try {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing history:", error);
  }
};

// API Routes
app.get("/api/history", (req, res) => {
  const history = readHistory();
  res.json(history);
});

app.post("/api/history", (req, res) => {
  const session = req.body;
  const history = readHistory();
  
  // Check if session already exists, update it if so
  const existingIndex = history.findIndex((h: any) => h.id === session.id);
  if (existingIndex >= 0) {
    history[existingIndex] = session;
  } else {
    history.unshift(session);
  }
  
  // Keep only last 10
  const trimmedHistory = history.slice(0, 10);
  writeHistory(trimmedHistory);
  
  res.json({ success: true, history: trimmedHistory });
});

app.delete("/api/history", (req, res) => {
  writeHistory([]);
  res.json({ success: true });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
