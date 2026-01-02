import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { paymentMiddleware, x402ResourceServer } from '@x402/express';
import { HTTPFacilitatorClient } from '@x402/core/server';
import { ExactEvmScheme } from '@x402/evm/exact/server';

import coursesRouter from './routes/courses.js';
import categoriesRouter from './routes/categories.js';
import { config } from './config/index.js';

// Load environment variables
dotenv.config();

const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Health check endpoint (free)
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'x402-api-hub',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API info endpoint (free)
app.get('/api/v2', (_req: Request, res: Response) => {
  res.json({
    name: 'x402 API Hub',
    version: '2.0.0',
    description: 'Pay-per-use API for Udemy coupon codes and course details',
    payment: {
      protocol: 'x402',
      facilitator: 'Coinbase',
      network: config.network,
      price: `$${config.paymentAmount} USDC per request`
    },
    endpoints: {
      courses: {
        url: '/api/v2/courses',
        method: 'GET',
        description: 'Get all courses with coupon codes grouped by category',
        price: `$${config.paymentAmount} USDC`
      },
      coursesByCategory: {
        url: '/api/v2/courses?category={category}',
        method: 'GET',
        description: 'Get courses filtered by category',
        price: `$${config.paymentAmount} USDC`
      },
      courseById: {
        url: '/api/v2/courses/:id',
        method: 'GET',
        description: 'Get specific course details with coupon code',
        price: `$${config.paymentAmount} USDC`
      }
    }
  });
});

// Create x402 facilitator client
const facilitatorClient = new HTTPFacilitatorClient({
  url: config.facilitatorUrl
});

// Create x402 resource server and register EVM scheme using .register() chain
const x402Server = new x402ResourceServer(facilitatorClient)
  .register('eip155:84532', new ExactEvmScheme());

// x402 Payment protected routes configuration
// Routes MUST include the HTTP method and full path
const paymentConfig = {
  accepts: {
    scheme: 'exact' as const,
    price: `$${config.paymentAmount}`,
    network: config.network as 'eip155:84532',
    payTo: config.paymentRecipientAddress as `0x${string}`,
  },
  description: 'Access to Udemy course coupon codes and details',
  mimeType: 'application/json',
};

// Payment routes - the key format is "METHOD /path"
const paymentRoutes = {
  // Courses endpoints
  'GET /api/v2/courses': paymentConfig,
  'GET /api/v2/courses/grouped': paymentConfig,
  'GET /api/v2/courses/search': paymentConfig,
  'GET /api/v2/courses/category/*': paymentConfig,
  // Categories endpoints  
  'GET /api/v2/categories': paymentConfig,
  'GET /api/v2/categories/distinct': paymentConfig,
  'GET /api/v2/categories/stats': paymentConfig,
};

// Apply x402 payment middleware BEFORE mounting routers
// This middleware intercepts requests and returns 402 if no payment
app.use(
  paymentMiddleware(paymentRoutes, x402Server)
);

// Mount routers AFTER payment middleware (no payment middleware in routers)
app.use('/api/v2/courses', coursesRouter);
app.use('/api/v2/categories', categoriesRouter);

// Error handling middleware
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      status: 404
    }
  });
});

// Connect to MongoDB and start server
async function startServer(): Promise<void> {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('✅ Connected to MongoDB');

    app.listen(config.port, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║              x402 API Hub - Udemy Coupon Service                  ║
╠═══════════════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${config.port}                          ║
║  Network: ${config.network.padEnd(52)}║
║  Price per request: $${config.paymentAmount.padEnd(44)}║
║  Facilitator: ${config.facilitatorUrl.padEnd(47)}║
╠═══════════════════════════════════════════════════════════════════╣
║  Free Endpoints:                                                  ║
║  GET /health              - Health check                          ║
║  GET /api/v2              - API info                              ║
╠═══════════════════════════════════════════════════════════════════╣
║  Paid Endpoints ($${config.paymentAmount} USDC each):                                   ║
║  GET /api/v2/courses                  - Get all courses           ║
║  GET /api/v2/courses/grouped          - Courses by category       ║
║  GET /api/v2/courses/category/:cat    - Courses in category       ║
║  GET /api/v2/courses/search?q=        - Search courses            ║
║  GET /api/v2/courses/:id              - Get course by ID          ║
║  GET /api/v2/categories               - List categories           ║
║  GET /api/v2/categories/distinct      - Distinct categories       ║
║  GET /api/v2/categories/stats         - Category statistics       ║
╚═══════════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;
