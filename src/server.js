'use strict';

require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');

const config     = require('./config');
const auth       = require('./middleware/auth');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { success } = require('./utils/response');

// Routes
const chatRoute    = require('./routes/chat');
const imageRoute   = require('./routes/image');
const numinfoRoute = require('./routes/numinfo');

const app = express();

// ════════════════════════════════════════
//  SECURITY MIDDLEWARE
// ════════════════════════════════════════
app.use(helmet());

app.use(cors({
  origin: '*', // Change to specific domain in production
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'x-api-key'],
}));

// ════════════════════════════════════════
//  RATE LIMITING
// ════════════════════════════════════════
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max:      config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success:   false,
    error:     'Too many requests. Please try again later.',
    timestamp: new Date().toISOString(),
  },
});
app.use('/api', limiter);

// ════════════════════════════════════════
//  GENERAL MIDDLEWARE
// ════════════════════════════════════════
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(config.server.env === 'production' ? 'combined' : 'dev'));

// ════════════════════════════════════════
//  PUBLIC ROUTES (no auth needed)
// ════════════════════════════════════════

// Health check
app.get('/', (req, res) => {
  return success(res, {
    name:    'AIONIX Backend API',
    version: '1.0.0',
    status:  'running',
    author:  'Surya Singh (@sudosuryadeep)',
    docs:    'Send x-api-key header with all /api/* requests',
    endpoints: {
      health:  'GET  /',
      models:  'GET  /api/chat/models',
      chat:    'POST /api/chat',
      image:   'POST /api/image',
      numinfo: 'POST /api/numinfo',
      numget:  'GET  /api/numinfo/:number',
    },
  });
});

// Models — public (no auth)
app.get('/api/chat/models', (req, res) => {
  const { success: s } = require('./utils/response');
  const cfg = require('./config');
  return s(res, {
    models: Object.entries(cfg.apis.chat.models).map(([id, name]) => ({
      id: parseInt(id), name,
    })),
  });
});

// ════════════════════════════════════════
//  PROTECTED ROUTES (auth required)
// ════════════════════════════════════════
app.use('/api/chat',    auth, chatRoute);
app.use('/api/image',   auth, imageRoute);
app.use('/api/numinfo', auth, numinfoRoute);

// ════════════════════════════════════════
//  ERROR HANDLERS
// ════════════════════════════════════════
app.use(notFound);
app.use(errorHandler);

// ════════════════════════════════════════
//  START SERVER
// ════════════════════════════════════════
const PORT = config.server.port;

app.listen(PORT, () => {
  console.log('\n  ╔══════════════════════════════════════════╗');
  console.log('  ║       AIONIX BACKEND API SERVER         ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log(`  ║  URL  : http://localhost:${PORT}           ║`);
  console.log(`  ║  Mode : ${config.server.env.padEnd(34)}║`);
  console.log('  ╠══════════════════════════════════════════╣');
  console.log('  ║  POST /api/chat                         ║');
  console.log('  ║  POST /api/image                        ║');
  console.log('  ║  POST /api/numinfo                      ║');
  console.log('  ║  GET  /api/numinfo/:number              ║');
  console.log('  ╚══════════════════════════════════════════╝\n');
});

module.exports = app;