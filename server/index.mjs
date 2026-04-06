import http from "http";
import fs from "fs";
import path from "path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const DATA_FILE = path.join(__dirname, "data", "teas.json");
const DIST = path.join(ROOT, "dist");

const VALID_TYPES = new Set([
  "green",
  "black",
  "oolong",
  "white",
  "herbal",
  "pu-erh",
  "other",
]);

function clampStar(n) {
  return Math.min(5, Math.max(1, Math.round(Number(n))));
}

function normalizeEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.id !== "string" || typeof raw.name !== "string") return null;
  if (typeof raw.type !== "string" || !VALID_TYPES.has(raw.type)) return null;
  for (const k of ["aroma", "taste", "finish", "overall"]) {
    if (typeof raw[k] !== "number" || !Number.isFinite(raw[k])) return null;
  }
  const optStar = (key) => {
    const v = raw[key];
    if (typeof v === "number" && Number.isFinite(v)) return clampStar(v);
    return 3;
  };
  const friendName =
    typeof raw.friendName === "string" && raw.friendName.trim()
      ? raw.friendName.trim()
      : typeof raw.raterName === "string" && raw.raterName.trim()
        ? raw.raterName.trim()
        : "Unknown friend";
  return {
    id: raw.id,
    friendName,
    name: raw.name,
    type: raw.type,
    brand: typeof raw.brand === "string" ? raw.brand : "",
    notes: typeof raw.notes === "string" ? raw.notes : "",
    aroma: clampStar(raw.aroma),
    taste: clampStar(raw.taste),
    mouthfeel: optStar("mouthfeel"),
    finish: clampStar(raw.finish),
    sweetness: optStar("sweetness"),
    overall: clampStar(raw.overall),
    createdAt:
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : new Date().toISOString(),
  };
}

function loadTeas() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out = [];
    for (const item of parsed) {
      const e = normalizeEntry(item);
      if (e) out.push(e);
    }
    return out;
  } catch {
    return [];
  }
}

function saveTeas(list) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
}

let teas = loadTeas();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

function emitSync() {
  io.emit("sync", teas);
}

app.get("/api/teas", (_req, res) => {
  res.json(teas);
});

app.post("/api/teas", (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object") {
    return res.status(400).json({ error: "Invalid body" });
  }
  const draft = normalizeEntry({
    ...body,
    id: "temp",
    createdAt: new Date().toISOString(),
  });
  if (!draft) return res.status(400).json({ error: "Invalid entry" });
  const tea = {
    ...draft,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  teas = [tea, ...teas];
  saveTeas(teas);
  emitSync();
  res.status(201).json(tea);
});

app.patch("/api/teas/:id", (req, res) => {
  const { id } = req.params;
  const patch = req.body;
  if (!patch || typeof patch !== "object") {
    return res.status(400).json({ error: "Invalid body" });
  }
  const idx = teas.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  const merged = { ...teas[idx], ...patch, id };
  const normalized = normalizeEntry(merged);
  if (!normalized) return res.status(400).json({ error: "Invalid entry" });
  teas = teas.map((t) => (t.id === id ? normalized : t));
  saveTeas(teas);
  emitSync();
  res.json(normalized);
});

app.delete("/api/teas/:id", (req, res) => {
  const { id } = req.params;
  const before = teas.length;
  teas = teas.filter((t) => t.id !== id);
  if (teas.length === before) return res.status(404).json({ error: "Not found" });
  saveTeas(teas);
  emitSync();
  res.status(204).end();
});

app.post("/api/teas/import", (req, res) => {
  const { mode, entries } = req.body ?? {};
  if (mode !== "merge" && mode !== "replace") {
    return res.status(400).json({ error: "mode must be merge or replace" });
  }
  if (!Array.isArray(entries)) {
    return res.status(400).json({ error: "entries must be an array" });
  }
  const normalized = [];
  for (const item of entries) {
    const e = normalizeEntry({
      ...item,
      id: item?.id ?? "x",
      createdAt: item?.createdAt ?? new Date().toISOString(),
    });
    if (e) {
      normalized.push({
        ...e,
        id: randomUUID(),
        createdAt: e.createdAt,
      });
    }
  }
  if (normalized.length === 0) {
    return res.status(400).json({ error: "No valid entries" });
  }
  teas = mode === "replace" ? normalized : [...normalized, ...teas];
  saveTeas(teas);
  emitSync();
  res.json({ count: normalized.length, total: teas.length });
});

io.on("connection", (socket) => {
  socket.emit("sync", teas);
});

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || "0.0.0.0";
const isProd = process.env.NODE_ENV === "production";

if (isProd && fs.existsSync(path.join(DIST, "index.html"))) {
  app.use(express.static(DIST));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(DIST, "index.html"));
  });
}

httpServer.listen(PORT, HOST, () => {
  const url = `http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`;
  console.log(`Tea sync server listening on ${url} (bound to ${HOST}:${PORT})`);
  if (isProd && fs.existsSync(path.join(DIST, "index.html"))) {
    console.log("Serving static app from dist/");
  }
});
