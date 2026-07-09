import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { runResearch } from './server/research';

// Support both ESM and CJS environments
let __filename = '';
let __dirname = '';
try {
  __filename = fileURLToPath(import.meta.url);
  __dirname = path.dirname(__filename);
} catch (e) {
  __filename = __filename || '';
  __dirname = __dirname || process.cwd();
}

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Secure server-side lead research and qualification
  app.post('/api/leads/research', async (req, res) => {
    try {
      const {
        location = 'Abuja, Nigeria',
        preferredCities = [],
        minScore = 65,
        customServices = [],
        googleMapsApiKey = '',
        geminiApiKey = '',
        previousLeads = []
      } = req.body;

      // Prioritise keys from settings, fall back to environment variable
      const activeGeminiKey = geminiApiKey || process.env.GEMINI_API_KEY;
      const activeMapsKey = googleMapsApiKey || process.env.GOOGLE_MAPS_API_KEY;

      if (!activeGeminiKey || activeGeminiKey === 'MY_GEMINI_API_KEY' || activeGeminiKey.trim() === '') {
        return res.status(400).json({
          error: 'Missing Gemini API Key',
          message: 'Please configure your Gemini API Key in Settings or environment to run lead research.'
        });
      }

      // Create a progression-sender if we were streaming, otherwise just run
      // We will mock progress callback logs on console
      const leads = await runResearch({
        location,
        preferredCities,
        minScore,
        customServices,
        googleMapsApiKey: activeMapsKey,
        geminiApiKey: activeGeminiKey,
        previousLeads,
        onProgress: (status, message, percentage) => {
          console.log(`[Research Progress] ${status} (${percentage}%): ${message}`);
        }
      });

      return res.json({ success: true, leads });
    } catch (err: any) {
      console.error('Lead Research API handler error:', err);
      return res.status(500).json({
        error: 'Research Execution Error',
        message: err.message || 'An error occurred during live lead search.'
      });
    }
  });

  // Serve static assets or mount Vite middleware depending on mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AIDOS Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((e) => {
  console.error('[AIDOS Server] Failed to boot:', e);
});
