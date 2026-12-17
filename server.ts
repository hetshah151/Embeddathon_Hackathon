import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { param2Service, getAuditLogs } from './server/param2Service.ts';
import { runBenchmarkEvaluation, BENCHMARK_TEST_CASES } from './server/benchmarkSuite.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Warm up embedding engine when running as a long-lived server
if (!process.env.VERCEL) {
  param2Service.initialize().then(() => {
    console.log('Param 2 Embedding Service initialized successfully.');
  }).catch(err => {
    console.error('Error initializing Param 2 Embedding Service:', err);
  });
}

// Guarantee Param 2 service is initialized before handling any API request (essential for Vercel serverless cold starts)
app.use('/api', async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await param2Service.initialize();
    next();
  } catch (err) {
    next(err);
  }
});

// API Routes

// 1. Get all schemes
app.get('/api/schemes', (req: Request, res: Response) => {
  try {
    const schemes = param2Service.getSchemes();
    res.json({ schemes, total: schemes.length });
  } catch (error: unknown) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch schemes' });
  }
});

// 1b. Semantic Scheme Clustering & Overlap Map (0ms external API calls)
app.get('/api/schemes/clusters', async (req: Request, res: Response) => {
  try {
    const clusterMap = await param2Service.getSemanticClustersAndOverlap();
    res.json(clusterMap);
  } catch (error: unknown) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to compute semantic clusters' });
  }
});

// 1c. Vector-to-Vector Similar Schemes (0ms Param 2 API latency)
app.get('/api/schemes/:id/similar', async (req: Request, res: Response) => {
  try {
    const schemeId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!schemeId) {
      return res.status(400).json({ error: 'Scheme ID is required' });
    }
    const result = await param2Service.findSimilarSchemes(schemeId, 3);
    res.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to find similar schemes';
    res.status(msg.includes('not found') ? 404 : 500).json({ error: msg });
  }
});

// 2. Multilingual Search via Param 2 Cosine Similarity
app.post('/api/search', async (req: Request, res: Response) => {
  try {
    const { query, category } = req.body;
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const searchResult = await param2Service.search(query.trim(), category);
    res.json(searchResult);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Live Param 2 API unavailable — try one of the pre-cached example queries below.';
    if (msg.includes('Live Param 2 API unavailable')) {
      console.warn('Search notice (offline/uncached query):', msg);
      return res.status(200).json({ unavailable: true, error: msg });
    }
    console.error('Search endpoint error:', error);
    res.status(500).json({ error: msg });
  }
});

// 3. Model status & configuration audit
app.get('/api/model-status', (req: Request, res: Response) => {
  try {
    const config = param2Service.getModelConfig();
    res.json({
      ...config,
      serverTime: new Date().toISOString(),
      provider: "BharatGen (Built for BharatGen Embeddathon 2026)",
      embeddingModel: "param2-embedding",
      architecture: "Dense 2048-dimensional Cosine Vector Space",
      languagesSupported: 22,
      complianceNote: "STRICT COMPLIANCE: 0 LLMs, 0 External AI APIs, exclusively BharatGen Param 2 Embedding REST API"
    });
  } catch (error: unknown) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch model status' });
  }
});

// 4. Update runtime configuration (for judge live testing)
app.post('/api/model-config', async (req: Request, res: Response) => {
  try {
    const { apiKey, endpointUrl, modelName } = req.body;
    param2Service.setRuntimeConfig({ apiKey, endpointUrl, modelName });
    const updated = param2Service.getModelConfig();
    res.json({ success: true, updatedConfig: updated });
  } catch (error: unknown) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update config' });
  }
});

// 4b. Re-Index All Schemes endpoint (strictly Param 2)
app.post('/api/reindex', async (req: Request, res: Response) => {
  try {
    const forceLive = req.body?.forceLive !== false;
    const reindexResult = await param2Service.reindexAllSchemes(forceLive);
    res.json(reindexResult);
  } catch (error: unknown) {
    console.error('Re-index error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Re-indexing failed' });
  }
});

// 5. Get audit API call logs
app.get('/api/audit-logs', (req: Request, res: Response) => {
  try {
    const logs = getAuditLogs();
    res.json({ logs, count: logs.length });
  } catch (error: unknown) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch audit logs' });
  }
});

// 6. Run benchmark test suite
app.get('/api/benchmark/cases', (req: Request, res: Response) => {
  res.json({ cases: BENCHMARK_TEST_CASES });
});

app.post('/api/benchmark/run', async (req: Request, res: Response) => {
  try {
    const evalResults = await runBenchmarkEvaluation();
    res.json(evalResults);
  } catch (error: unknown) {
    console.error('Benchmark execution error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Benchmark run failed' });
  }
});

// Vite middleware or static serving
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YojanaSetu server running at http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch(err => {
    console.error('Failed to start server:', err);
  });
}

export default app;
