import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import session from "express-session";
import db from "./src/db.ts";
import path from "path";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*" }
  });

  const PORT = 3000;

  app.use(express.json());
  app.use(session({
    secret: 'lumina-quantum-key-2024',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, sameSite: 'lax' }
  }));

  // API Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (email && password) {
      (req.session as any).user = { email };
      res.json({ success: true, user: { email, role: 'ADMIN' } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.get("/api/nodes", (req, res) => {
    const nodes = db.prepare("SELECT * FROM nodes").all();
    res.json(nodes);
  });

  app.get("/api/alerts", (req, res) => {
    const alerts = db.prepare("SELECT * FROM alerts ORDER BY created_at DESC").all();
    res.json(alerts);
  });

  app.post("/api/alerts/:id/resolve", (req, res) => {
    db.prepare("UPDATE alerts SET status = 'RESOLVED' WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Real-time Telemetry Simulation
  setInterval(() => {
    const nodes = db.prepare("SELECT id FROM nodes").all() as { id: number }[];
    const telemetry = nodes.map(node => ({
      nodeId: node.id,
      gpuLoad: Math.floor(Math.random() * 60) + 20,
      memoryUsage: Math.floor(Math.random() * 40) + 30,
      temperature: Math.floor(Math.random() * 30) + 45,
      throughput: Math.random() * 12 + 2
    }));
    
    io.emit("telemetry", telemetry);
  }, 1000);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Lumina Server running on http://localhost:${PORT}`);
  });
}

startServer();
