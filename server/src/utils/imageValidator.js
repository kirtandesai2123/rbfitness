const ALLOWED_RASTER_DATA_URI = /^data:image\/(webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i;

/**
 * Validates image strings submitted to the API to prevent SVG/XSS injection
 * and enforce cloud database byte limits.
 */
function validateImageInput(value, { maxBytes = 150 * 1024, fieldLabel = 'Image' } = {}) {
  if (value === undefined || value === null || value === '') {
    return { valid: true, cleanValue: '' };
  }

  if (typeof value !== 'string') {
    return { valid: false, error: `${fieldLabel} must be a valid image string.` };
  }

  const trimmed = value.trim();

  // Explicitly block SVG and javascript URIs to prevent stored XSS
  if (/^data:image\/svg\+xml/i.test(trimmed) || /^javascript:/i.test(trimmed)) {
    return { valid: false, error: `${fieldLabel} format is not permitted for security reasons.` };
  }

  // Allow safe local/static asset paths or HTTPS image URLs
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('https://')) {
    if (trimmed.length > 2048) {
      return { valid: false, error: `${fieldLabel} URL is too long.` };
    }
    return { valid: true, cleanValue: trimmed };
  }

  // Validate raster base64 data URI (WebP / JPEG / PNG)
  if (!ALLOWED_RASTER_DATA_URI.test(trimmed)) {
    return {
      valid: false,
      error: `${fieldLabel} must be a valid WebP, JPEG, or PNG image.`,
    };
  }

  const base64Data = trimmed.split(',')[1] || '';
  const estimatedBytes = Math.floor((base64Data.length * 3) / 4);
  if (estimatedBytes > maxBytes) {
    const maxKb = Math.round(maxBytes / 1024);
    return {
      valid: false,
      error: `${fieldLabel} exceeds the ${maxKb} KB cloud storage limit. Please upload a compressed photo.`,
    };
  }

  return { valid: true, cleanValue: trimmed };
}

module.exports = { validateImageInput };
