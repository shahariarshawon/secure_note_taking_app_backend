import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './modules/auth/auth.routes';
import noteRoutes from './modules/note/note.routes';
import postRoutes from './modules/post/post.routes';
import adminRoutes from './modules/admin/admin.routes';
import profileRoutes from './modules/profile/profile.routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

// Render and other hosting platforms use a reverse proxy.
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Global middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//  main route
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Secure Note-Taking Application API',
    version: '1.0.0',
    documentation: 'API is running successfully',
    health: '/health',
  });
});

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
  });
});

// Limit repeated authentication requests
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/notes', noteRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/profile', profileRoutes);

// Global error handler must come after routes.
app.use(errorHandler);

export default app;