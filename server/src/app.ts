import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { errorHandler } from './middlewares';
import router from './routes/v1';

dotenv.config();

const app: Application = express();
//Set for tailscale
app.set('trust proxy', 1);

// --------------- Security Middleware ---------------
app.use(helmet()); // Secure HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));

// Apply rate limiting to all requests
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window`
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

app.use(express.json({ limit: '50mb' })); // Prevent large payload attacks
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// --------------- Health Check ---------------
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --------------- Routes ---------------
app.use('/api/v1', router);

// --------------- Error Handler ---------------
app.use(errorHandler);

export default app;
