require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');
const os = require('os');

function getLanIp() {
  const ifaces = os.networkInterfaces();
  for (const dev in ifaces) {
    for (const details of ifaces[dev]) {
      if (details.family === 'IPv4' && !details.internal) {
        return details.address;
      }
    }
  }
  return 'localhost';
}

const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const errorHandler = require('./middleware/errorHandler');
const { isAllowedOrigin } = require('./config/secrets');
const { getMysqlPool } = require('./config/mysql');
const { getStorageMode } = require('./utils/dataStore');

const app = express();
const PORT = process.env.PORT || 5001;

// Trust first reverse proxy (Hostinger / Cloudflare / Nginx) for accurate rate limiting & protocol headers
app.set('trust proxy', 1);
app.disable('x-powered-by');

// --- Rate Limiters (Anti-DDoS / Brute Force / Spam Prevention) ---
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again after 15 minutes.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes before trying again.' },
});

const enrollLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many enrollment submissions from this network. Please wait a few minutes or ask reception.' },
});

// --- Global Security & Hosting Protocol Middleware ---
app.use((req, res, next) => {
  // Block probes targeting server internals, data files, or hidden config files
  if (/^\/(\.env|\.git|server\/|data\/)/i.test(req.path)) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'http:'],
        frameSrc: [
          "'self'",
          'https://www.google.com',
          'https://maps.google.com',
          'https://*.google.com',
        ],
        connectSrc: ["'self'", 'https:', 'http:', 'ws:', 'wss:'],
      },
    },
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      const err = new Error('Origin not allowed by CORS policy');
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
  })
);
app.use(compression({ level: 6, threshold: 1024 }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());
app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/qr-enroll', enrollLimiter);

// Ensure API responses are never cached by intermediate proxies
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Serve uploaded gallery images statically
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Network info for QR code phone scanning
app.get('/api/network-info', (_req, res) => {
  const lanIp = getLanIp();
  res.json({
    lan_ip: lanIp,
    client_url: `http://${lanIp}:5173`,
    api_url: `http://${lanIp}:${PORT}/api`,
  });
});

// --- Routes ---
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', async (_req, res) => {
  const storage = await getStorageMode();
  res.json({ status: 'ok', storage, timestamp: new Date().toISOString() });
});

// Serve production frontend build if available
const clientDist = path.join(__dirname, '../../client/dist');
app.use(
  '/assets',
  express.static(path.join(clientDist, 'assets'), {
    maxAge: '30d',
    immutable: true,
  })
);
app.use(
  express.static(clientDist, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

// SPA fallback for non-API routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return next();
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(clientDist, 'index.html'));
});

// 404 handler for API routes
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`RB Fitness API server running on port ${PORT}`);
  getMysqlPool().catch(() => {});
});

module.exports = app;
