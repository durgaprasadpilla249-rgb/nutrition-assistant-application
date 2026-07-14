import './env.js';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import { initDb } from './db.js';
import authRoutes from './routes/auth.js';
import logsRoutes from './routes/logs.js';
import waterRoutes from './routes/water.js';
import plannerRoutes from './routes/planner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for simplicity in local dev environment
  credentials: true
}));
app.use(express.json());

// Routes Setup
app.use('/api/auth', authRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/water', waterRoutes);
app.use('/api/planner', plannerRoutes);

// Simple healthcheck
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Initialize database and start server
const startServer = async () => {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
