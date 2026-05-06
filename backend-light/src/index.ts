import express from 'express';
import cors from 'cors';
import routes from './routes.js';

const app = express();
const PORT = parseInt(process.env.PORT ?? '8080', 10);

// CORS
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? 'http://localhost:3780')
  .split(',')
  .map((s) => s.trim());

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend-light running on port ${PORT}`);
  console.log(`   CORS origins: ${allowedOrigins.join(', ')}`);
});

