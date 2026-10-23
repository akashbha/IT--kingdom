import dotenv from 'dotenv';
dotenv.config();

import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { apiApp } from './server/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const distPath = path.resolve(__dirname, 'frontend', 'dist');

// Mount backend API routes under /api
app.use(apiApp);

// Serve static frontend assets
app.use(express.static(distPath));

// SPA fallback: any route outside /api serves index.html
app.use((req, res) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head><title>IT Kingdom Bengaluru</title></head>
          <body style="font-family: sans-serif; text-align: center; padding: 40px;">
            <h2>IT Kingdom Platform Initializing...</h2>
            <p>Frontend production build is generating. Please run <code>npm run build</code> if running manually.</p>
          </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.info(`=======================================================`);
  console.info(`🚀 IT Kingdom Server running on http://0.0.0.0:${PORT}`);
  console.info(`📁 Serving static frontend from: ${distPath}`);
  console.info(`🔌 API Health: http://localhost:${PORT}/api/health`);
  console.info(`=======================================================`);
});
