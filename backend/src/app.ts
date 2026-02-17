import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import routes from './routes';
import inngestHandler from './inngest';
import { activityLogger } from './middlewares/activityLogger';
import { errorHandler, notFound } from './middlewares/errorHandler';

dotenv.config();

const app: Application = express();

// Middlewares
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Activity Logger - must be after body parsers
app.use(activityLogger);

// Inngest
app.use('/api/inngest', inngestHandler);

// Routes
app.use('/api', routes);

// Root Route
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'Welcome to SchoolFlow API' });
});

// Health check
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler - must be after all routes
app.use(notFound);

// Error handling middleware - must be last
app.use(errorHandler);

export default app;
