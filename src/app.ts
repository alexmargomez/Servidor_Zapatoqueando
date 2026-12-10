import express from 'express';
import cors from 'cors';
import path from 'path';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { apiRouter } from './shared/infrastructure/http/routes/api.routes';
import { tileRouter } from './modules/uploads/infrastructure/routes/tile.routes';

export const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Demasiadas peticiones desde esta IP, por favor intente de nuevo después de 15 minutos',
});

app.use((req, _res, next) => {
  console.log(`[REQ] ${req.method} ${req.url} | Content-Type: ${req.headers['content-type']}`);
  next();
});
app.use(express.json());

app.use('/api/auth', apiLimiter);
app.use('/api', apiRouter);
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint de API no encontrado.' });
});

const publicDir = path.resolve(process.cwd(), 'public');

app.use(
  express.static(publicDir, {
    maxAge: '1d',
    etag: true,
    setHeaders: (res, filePath) => {
      if (
        filePath.endsWith('.html') ||
        filePath.endsWith('sw.js') ||
        filePath.endsWith('.webmanifest')
      ) {
        if (filePath.endsWith('.webmanifest')) {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
        }
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  })
);

app.use('/map-cache', tileRouter);

app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.use(
  (
    err: { name?: string; type?: string; statusCode?: number; message?: string },
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (res.headersSent) {
      return next(err);
    }
    const isClientError =
      err?.name === 'MulterError' ||
      err?.name === 'DomainException' ||
      err?.name === 'InvalidUploadException' ||
      err?.type === 'entity.parse.failed';
    const status =
      typeof err?.statusCode === 'number'
        ? err.statusCode
        : isClientError
          ? 400
          : 500;
    res.status(status).json({
      error: err?.message || 'Error procesando la solicitud.',
    });
  }
);

export default app;
