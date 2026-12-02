/**
 * Cloud-optimized client-side image compression utilities.
 * Drawing onto HTML5 canvas automatically strips sensitive EXIF metadata
 * (GPS coordinates, camera serial numbers, timestamps) for user privacy.
 */

let webpSupportedCache = null;

function supportsWebPEncoding() {
  if (webpSupportedCache !== null) return webpSupportedCache;
  try {
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 1;
    testCanvas.height = 1;
    webpSupportedCache = testCanvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    webpSupportedCache = false;
  }
  return webpSupportedCache;
}

function estimateDataUrlBytes(dataUrl) {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.floor((base64.length * 3) / 4);
}

/**
 * Compresses an Image or Video element for cloud storage using WebP (or JPEG fallback)
 * and an adaptive quality loop to stay within targetBytes.
 */
export function compressElementForCloud(
  source,
  srcWidth,
  srcHeight,
  { maxDimension = 320, targetBytes = 28 * 1024, initialQuality = 0.76, minQuality = 0.48 } = {}
) {
  let width = srcWidth || maxDimension;
  let height = srcHeight || maxDimension;

  if (width > height) {
    if (width > maxDimension) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    }
  } else if (height > maxDimension) {
    width = Math.round((width * maxDimension) / height);
    height = maxDimension;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

  const mimeType = supportsWebPEncoding() ? 'image/webp' : 'image/jpeg';
  let quality = initialQuality;
  let dataUrl = canvas.toDataURL(mimeType, quality);
  let byteSize = estimateDataUrlBytes(dataUrl);

  while (byteSize > targetBytes && quality > minQuality) {
    quality = Math.max(minQuality, Number((quality - 0.08).toFixed(2)));
    dataUrl = canvas.toDataURL(mimeType, quality);
    byteSize = estimateDataUrlBytes(dataUrl);
  }

  return {
    dataUrl,
    byteSize,
    format: mimeType === 'image/webp' ? 'WEBP' : 'JPEG',
  };
}
