import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { connectDatabase, getStorageMode } from './config/db.js';
import { listEmployees, seedIfEmpty } from './repositories/employeeRepository.js';
import employeeRoutes from './routes/employees.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    const data = await listEmployees();
    res.status(200).json({
      status: 'ok',
      service: 'Vanguard HR API',
      storageMode: getStorageMode(),
      headcount: data.total,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ status: 'error', error: error.message });
  }
});

app.use('/api/employees', employeeRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON request body.' });
  }
  console.error('[Unhandled Server Error]', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

async function bootstrap() {
  await connectDatabase();
  await seedIfEmpty();

  app.listen(PORT, () => {
    console.log(
      `[Server] Vanguard HR API listening on http://localhost:${PORT} (storage: ${getStorageMode()})`
    );
  });
}

bootstrap().catch((error) => {
  console.error('[Fatal] Failed to start server:', error);
  process.exit(1);
});
