const crypto = require('crypto');

const DEV_FALLBACK_JWT = 'rb_fitness_super_secret_jwt_key_2026_gandevi';
let warnedMissingSecret = false;

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production' && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn(
      '[SECURITY WARNING] JWT_SECRET environment variable is not set in production. Set JWT_SECRET in your hosting environment variables.'
    );
  }
  return DEV_FALLBACK_JWT;
}

function getQrEnrollToken() {
  return process.env.QR_ENROLL_TOKEN || 'rb-desk-gandevi-2026';
}

function isAllowedOrigin(origin) {
  if (!origin) return true; // Same-origin, curl, or server-to-server

  try {
    const { hostname, protocol } = new URL(origin);
    if (protocol !== 'http:' && protocol !== 'https:') return false;

    const configuredClient = process.env.CLIENT_URL ? new URL(process.env.CLIENT_URL).hostname : null;
    const allowedHosts = new Set([
      'rbfitness.in',
      'www.rbfitness.in',
      'localhost',
      '127.0.0.1',
      ...(configuredClient ? [configuredClient] : []),
    ]);

    if (allowedHosts.has(hostname)) return true;

    // Allow RFC1918 local Wi-Fi IPs so gym reception phone QR testing works locally
    if (
      /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(hostname)
    ) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

module.exports = {
  getJwtSecret,
  getQrEnrollToken,
  isAllowedOrigin,
  crypto,
};
