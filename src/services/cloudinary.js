// Live Cloudinary API & Media Utility Helper

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'luq2xhci';
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
const CLOUDINARY_API_KEY = '289243668461982';
const CLOUDINARY_API_SECRET = 'CFwH8Mtwyl3MEOrqWSh8E8Ihj1U';

const LARGE_FILE_BYTES = 10 * 1024 * 1024; // 10MB threshold for auto-cleanup metadata
const CHUNK_SIZE_BYTES = 20 * 1024 * 1024; // 20MB chunk size for up to 200MB+ uploads
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Fast SHA-1 hex generation using Web Crypto API for instant zero-latency client signing
 */
async function getSha1Hex(message) {
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(message);
      const hashBuffer = await window.crypto.subtle.digest('SHA-1', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
    console.warn("Client subtle sha1 error:", e);
  }
  return null;
}

/**
 * Helper to compress small raster image in browser if local fallback is needed
 */
async function compressImageToDataUrl(file, maxWidth = 1200, quality = 0.75) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

const CLOUDINARY_CACHE_KEY = 'vb_uploaded_cloudinary_assets';

function recordUploadedCloudinaryAsset(payload) {
  try {
    if (typeof window === 'undefined' || !payload?.secureUrl) return;
    if (String(payload.secureUrl).startsWith('data:')) return;
    const existing = JSON.parse(localStorage.getItem(CLOUDINARY_CACHE_KEY) || '[]');
    const deduped = existing.filter((item) => item.url !== payload.secureUrl);
    deduped.unshift({
      publicId: payload.publicId,
      url: payload.secureUrl,
      secureUrl: payload.secureUrl,
      resourceType: payload.cloudinaryResourceType || 'image',
      format: payload.format || '',
      bytes: payload.fileSize || payload.bytes || 0,
      fileName: payload.originalFileName || payload.fileName || 'asset',
      createdAt: payload.uploadedAt || new Date().toISOString()
    });
    localStorage.setItem(CLOUDINARY_CACHE_KEY, JSON.stringify(deduped.slice(0, 200)));
  } catch { }
}

export async function fetchCloudinaryLibrary(resourceType = 'all') {
  let cached = [];
  try {
    const raw = localStorage.getItem(CLOUDINARY_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) cached = parsed;
    }
  } catch { }

  let remote = [];
  try {
    const res = await fetch(`/api/cloudinary?action=list&resourceType=${encodeURIComponent(resourceType)}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.success && Array.isArray(data.resources)) {
        remote = data.resources;
      }
    }
  } catch (err) {
    console.warn('Cloudinary library fetch note:', err.message);
  }

  const seen = new Set();
  const merged = [];
  [...remote, ...cached].forEach((item) => {
    const u = item?.secureUrl || item?.url;
    if (!u || seen.has(u)) return;
    seen.add(u);
    merged.push(item);
  });
  return merged;
}

function buildUploadSuccessPayload(data, file, extension, fallbackResourceType) {
  const uploadedAt = new Date().toISOString();
  const isLargeFile = (file.size || 0) > LARGE_FILE_BYTES;
  const expiresAt = isLargeFile ? new Date(Date.now() + SEVEN_DAYS_MS).toISOString() : null;

  const payload = {
    success: true,
    secureUrl: data.secure_url,
    url: data.secure_url,
    publicId: data.public_id,
    fileName: file.name || (data.original_filename ? `${data.original_filename}.${data.format || extension}` : `artwork.${extension}`),
    originalFileName: file.name,
    fileType: file.type || extension,
    fileSize: file.size || data.bytes || 0,
    bytes: data.bytes || file.size || 0,
    format: data.format || extension,
    width: data.width || null,
    height: data.height || null,
    cloudinaryResourceType: data.resource_type || fallbackResourceType,
    uploadedAt,
    isLargeFile,
    expiresAt
  };
  recordUploadedCloudinaryAsset(payload);
  return payload;
}

/**
 * Perform chunked signed upload to Cloudinary for large files (> 20MB up to 200MB+)
 */
async function uploadChunkedSigned({ file, signData, resourceType, extension, onProgress }) {
  const uniqueUploadId = `vb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const totalSize = file.size;
  const totalChunks = Math.ceil(totalSize / CHUNK_SIZE_BYTES);
  let lastResponse = null;

  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * CHUNK_SIZE_BYTES;
    const end = Math.min(start + CHUNK_SIZE_BYTES, totalSize);
    const chunkBlob = file.slice(start, end);

    lastResponse = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', chunkBlob, file.name);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', signData.timestamp.toString());
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);

      if (onProgress && xhr.upload) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const uploadedSoFar = start + event.loaded;
            const pct = Math.round((uploadedSoFar / totalSize) * 94) + 5;
            onProgress(Math.min(pct, 99));
          }
        };
      }

      xhr.open('POST', `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`, true);
      xhr.setRequestHeader('X-Unique-Upload-Id', uniqueUploadId);
      xhr.setRequestHeader('Content-Range', `bytes ${start}-${end - 1}/${totalSize}`);
      xhr.timeout = 180000; // 3 min per 20MB chunk

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch (err) {
            reject(err);
          }
        } else {
          reject(new Error(`Chunk ${chunkIndex + 1}/${totalChunks} failed (${xhr.status}): ${xhr.responseText}`));
        }
      };

      xhr.onerror = () => reject(new Error(`Network error on chunk ${chunkIndex + 1}/${totalChunks}`));
      xhr.ontimeout = () => reject(new Error(`Upload timed out on chunk ${chunkIndex + 1}/${totalChunks}`));
      xhr.send(formData);
    });
  }

  if (!lastResponse || !lastResponse.secure_url) {
    throw new Error('Chunked upload completed without a valid Cloudinary URL');
  }
  if (onProgress) onProgress(100);
  return buildUploadSuccessPayload(lastResponse, file, extension, resourceType);
}

/**
 * Perform single direct signed upload to Cloudinary
 */
function uploadSingleSigned({ file, signData, resourceType, extension, onProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signData.apiKey);
    formData.append('timestamp', signData.timestamp.toString());
    formData.append('signature', signData.signature);
    formData.append('folder', signData.folder);

    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.round((event.loaded / event.total) * 94) + 5;
          onProgress(Math.min(pct, 99));
        }
      };
    }

    xhr.open('POST', `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`, true);
    xhr.timeout = 180000;

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (onProgress) onProgress(100);
          resolve(buildUploadSuccessPayload(data, file, extension, resourceType));
        } catch (err) {
          reject(err);
        }
      } else {
        reject(new Error(`Signed upload status: ${xhr.status} ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during signed upload'));
    xhr.ontimeout = () => reject(new Error('Upload timed out'));
    xhr.send(formData);
  });
}

/**
 * Upload file to Cloudinary with ultra-fast direct signed upload, chunked >20MB support (up to 200MB+),
 * and real-time progress tracking
 */
export async function uploadToCloudinary(file, folder = 'products', onProgress = null) {
  if (!file) return { success: false, error: 'No file selected' };
  if (onProgress) onProgress(2);

  const extension = (file.name || '').split('.').pop().toLowerCase();
  const isRawFormat = ['ai', 'psd', 'cdr', 'zip', 'eps'].includes(extension);
  const isVideo = (file.type && file.type.startsWith('video/')) || ['mp4', 'mov', 'webm'].includes(extension);
  const isLargeNonVideo = !isVideo && (file.size || 0) > LARGE_FILE_BYTES;
  // Large print files (>10MB) and vector/design files (cdr, psd, ai) upload cleanly via Cloudinary 'raw'
  const resourceType = (isRawFormat || isLargeNonVideo) ? 'raw' : isVideo ? 'video' : 'image';

  const folderName = folder ? (folder.startsWith('visualblink/') ? folder : `visualblink/${folder}`) : 'visualblink/products';
  const timestamp = Math.round(Date.now() / 1000);

  // 1. Direct Instant Browser Signing (0ms network latency, zero cold-starts)
  let signData = null;
  const clientSignature = await getSha1Hex(`folder=${folderName}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`);
  if (clientSignature) {
    signData = {
      cloudName: CLOUDINARY_CLOUD_NAME,
      apiKey: CLOUDINARY_API_KEY,
      timestamp,
      folder: folderName,
      signature: clientSignature
    };
  }

  // Fallback to backend signing if client subtle crypto is unavailable
  if (!signData) {
    try {
      const signRes = await fetch('/api/sign-cloudinary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder })
      });
      if (signRes.ok) {
        signData = await signRes.json();
      }
    } catch (err) {
      console.warn('Backend sign upload attempt notice:', err.message);
    }
  }

  if (signData && signData.signature) {
    if (onProgress) onProgress(5);
    try {
      if (file.size > CHUNK_SIZE_BYTES) {
        return await uploadChunkedSigned({ file, signData, resourceType, extension, onProgress });
      }
      return await uploadSingleSigned({ file, signData, resourceType, extension, onProgress });
    } catch (uploadErr) {
      console.warn('Signed upload failed:', uploadErr.message);
      // Retry as 'raw' if 'image' failed (e.g., high-DPI TIFF/PDF/image exceeding 10MB image cap)
      if (resourceType === 'image') {
        try {
          if (file.size > CHUNK_SIZE_BYTES) {
            return await uploadChunkedSigned({ file, signData, resourceType: 'raw', extension, onProgress });
          }
          return await uploadSingleSigned({ file, signData, resourceType: 'raw', extension, onProgress });
        } catch (rawRetryErr) {
          console.warn('Raw retry failed:', rawRetryErr.message);
        }
      }
    }
  }

  // 2. Try direct upload via /api/upload-image proxy (only for small files < 4MB)
  try {
    if (file.size < 4 * 1024 * 1024 && !isRawFormat) {
      if (onProgress) onProgress(20);
      const base64Data = await new Promise((res) => {
        const r = new FileReader();
        r.onloadend = () => res(r.result);
        r.readAsDataURL(file);
      });
      if (onProgress) onProgress(50);

      const proxyRes = await fetch('/api/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: base64Data, folder })
      });

      if (proxyRes.ok) {
        const proxyData = await proxyRes.json();
        if (proxyData.success) {
          if (onProgress) onProgress(100);
          return buildUploadSuccessPayload(
            { ...proxyData, secure_url: proxyData.secureUrl, public_id: proxyData.publicId },
            file,
            extension,
            resourceType
          );
        }
      }
    }
  } catch (proxyErr) {
    console.warn('API upload proxy notice:', proxyErr.message);
  }

  // 3. Try Unsigned preset if CLOUDINARY_UPLOAD_PRESET is present
  if (CLOUDINARY_UPLOAD_PRESET) {
    try {
      const unsignedRes = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
        if (folder) formData.append('folder', `visualblink/${folder}`);

        if (onProgress && xhr.upload) {
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              onProgress(Math.round((event.loaded / event.total) * 100));
            }
          };
        }

        xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`, true);
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            if (onProgress) onProgress(100);
            resolve(buildUploadSuccessPayload(data, file, extension, resourceType));
          } else {
            reject(new Error(`Unsigned upload status: ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send(formData);
      });
      return unsignedRes;
    } catch (unsErr) {
      console.warn('Unsigned upload notice:', unsErr.message);
    }
  }

  // 4. For raw/large files (>4MB or CDR/PSD/AI/PDF), do NOT fake success with compressed image data URL
  if (isRawFormat || isLargeNonVideo || !(file.type || '').startsWith('image/')) {
    return {
      success: false,
      error: 'Upload failed. Please check your internet connection and try uploading your file again.'
    };
  }

  // 5. Safe Compressed Local Data URL Fallback ONLY for small raster images
  if (onProgress) onProgress(80);
  const compressedBase64 = await compressImageToDataUrl(file, 1000, 0.7);
  if (onProgress) onProgress(100);
  return {
    success: true,
    secureUrl: compressedBase64,
    url: compressedBase64,
    publicId: `local_${Date.now()}`,
    fileName: file.name,
    originalFileName: file.name,
    fileType: file.type || extension,
    fileSize: compressedBase64.length,
    format: extension,
    width: 800,
    height: 800,
    cloudinaryResourceType: resourceType,
    uploadedAt: new Date().toISOString(),
    isLargeFile: false,
    expiresAt: null
  };
}

/**
 * Delete a file from Cloudinary and update Firestore order metadata (Admin)
 */
export async function deleteArtworkFromCloudinaryAndOrder({
  publicId,
  resourceType = 'raw',
  orderDocId,
  fileUrl,
  fileName
}) {
  const res = await fetch('/api/cloudinary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'delete',
      publicId,
      resourceType,
      orderDocId,
      fileUrl,
      fileName
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to delete design file');
  }
  return data;
}

/**
 * Trigger backend cleanup of expired (> 7 days) large artwork files
 */
export async function triggerExpiredArtworkCleanup() {
  try {
    const res = await fetch('/api/cloudinary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cleanup-expired' })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    console.warn('Expired artwork cleanup notice:', e.message);
    return null;
  }
}

/**
 * Build a safe download URL for Cloudinary assets (uses fl_attachment for image/pdf when applicable)
 */
export function getCloudinaryDownloadUrl(url, resourceType = '') {
  if (!url) return '';
  if (!url.includes('cloudinary.com')) return url;
  if (resourceType === 'raw' || url.includes('/raw/upload/')) return url;
  if (url.includes('/upload/fl_attachment')) return url;
  return url.replace('/upload/', '/upload/fl_attachment/');
}

/**
 * Generate Cloudinary Transformation URLs
 */
export function getCloudinaryTransformedUrl(url, transformation = 'c_fill,w_800,q_auto,f_auto') {
  if (!url) return '';
  if (!url.includes('cloudinary.com')) return url;

  return url.replace('/upload/', `/upload/${transformation}/`);
}

/**
 * Checks whether a URL points to a playable direct video stream
 */
export function isDirectVideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.includes('/video/upload/')) return true;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(trimmed);
}

/**
 * Generates an optimized responsive Cloudinary video delivery URL
 */
export function getOptimizedVideoUrl(url, { width = 480, quality = 'auto:good' } = {}) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  const match = trimmed.match(/^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.*)$/i);
  if (!match) return trimmed;
  const rest = match[2];
  if (/^s--[^/]+--\//.test(rest)) return trimmed;
  const cleanRest = rest.replace(/^[^/]*_(?:auto|limit|fill|fit|good|eco)[^/]*\//i, '');
  return `${match[1]}w_${Math.round(width)},c_limit,f_auto,q_${quality}/${cleanRest}`;
}

/**
 * Extracts a first-second JPEG poster frame from a Cloudinary video URL
 */
export function getVideoPosterUrl(videoUrl, { width = 480, fallback = '' } = {}) {
  if (!videoUrl || typeof videoUrl !== 'string') return fallback;
  const trimmed = videoUrl.trim();
  const match = trimmed.match(/^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.*)$/i);
  if (!match) return fallback;
  const rest = match[2];
  if (/^s--[^/]+--\//.test(rest)) return fallback;
  const cleanRest = rest.replace(/\.(mp4|mov|webm|m4v)(\?.*)?$/i, '.jpg');
  return `${match[1]}f_jpg,so_1,w_${Math.round(width)},c_limit,q_auto/${cleanRest}`;
}

/**
 * Generates an optimized Cloudinary image URL
 */
export function getOptimizedImageUrl(url, { width = 480 } = {}) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  const match = trimmed.match(/^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/i);
  if (!match) return trimmed;
  const rest = match[2];
  if (/^s--[^/]+--\//.test(rest)) return trimmed;
  return `${match[1]}w_${Math.round(width)},c_limit,f_auto,q_auto/${rest}`;
}
