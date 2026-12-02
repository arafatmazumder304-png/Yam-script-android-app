export const MAX_IMAGE_URL_LENGTH = 2048;

/**
 * Normalizes popular cloud-sharing links (Google Drive, Dropbox, GitHub blob)
 * into direct renderable HTTPS image URLs for Web and Android WebView.
 */
export function normalizeHostedImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Allow relative local assets (bundled defaults) as-is
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('assets/')) {
    return trimmed;
  }

  // Google Drive: https://drive.google.com/file/d/<ID>/view?usp=sharing
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }

  // Google Drive: https://drive.google.com/open?id=<ID> or uc?id=<ID>
  const driveQueryMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i);
  if (driveQueryMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveQueryMatch[1]}`;
  }

  // Dropbox share links -> direct raw stream
  if (/^https?:\/\/(www\.)?dropbox\.com\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    } catch {
      return trimmed;
    }
  }

  // GitHub file page -> raw.githubusercontent.com
  const ghBlobMatch = trimmed.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
  if (ghBlobMatch) {
    return `https://raw.githubusercontent.com/${ghBlobMatch[1]}/${ghBlobMatch[2]}/${ghBlobMatch[3]}`;
  }

  return trimmed;
}

export interface HostedImageValidation {
  valid: boolean;
  isOnlineHosted: boolean;
  isLocalAsset: boolean;
  reason?: string;
}

export function validateHostedImageUrl(url: string): HostedImageValidation {
  const clean = url.trim();
  if (!clean) {
    return { valid: false, isOnlineHosted: false, isLocalAsset: false, reason: 'Image URL is empty' };
  }

  if (clean.startsWith('data:')) {
    return {
      valid: false,
      isOnlineHosted: false,
      isLocalAsset: false,
      reason: 'Base64 data URLs cannot be synced online. Upload the image or paste an https:// hosted URL.',
    };
  }

  if (clean.length > MAX_IMAGE_URL_LENGTH) {
    return {
      valid: false,
      isOnlineHosted: false,
      isLocalAsset: false,
      reason: `URL exceeds ${MAX_IMAGE_URL_LENGTH} characters.`,
    };
  }

  if (/^https?:\/\//i.test(clean)) {
    try {
      const parsed = new URL(clean);
      const isHttps = parsed.protocol === 'https:';
      return {
        valid: true,
        isOnlineHosted: true,
        isLocalAsset: false,
        reason: isHttps ? undefined : 'HTTP links may be blocked in mobile apps; HTTPS is recommended.',
      };
    } catch {
      return {
        valid: false,
        isOnlineHosted: false,
        isLocalAsset: false,
        reason: 'Please enter a valid https:// image URL.',
      };
    }
  }

  if (clean.startsWith('/') || clean.startsWith('assets/') || clean.startsWith('./')) {
    return { valid: true, isOnlineHosted: false, isLocalAsset: true };
  }

  return {
    valid: false,
    isOnlineHosted: false,
    isLocalAsset: false,
    reason: 'URL must start with https:// (e.g. https://i.ibb.co/...)',
  };
}

/**
 * Downscales large phone camera / high-res images prior to cloud upload
 * while preserving PNG/WebP transparency and leaving GIF/SVG untouched.
 */
export async function optimizeImageForUpload(file: File, maxDimension = 1600): Promise<{
  blob: Blob;
  contentType: string;
  extension: string;
}> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return {
      blob: file,
      contentType: file.type,
      extension: file.type === 'image/svg+xml' ? 'svg' : 'gif',
    };
  }

  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    return {
      blob: file,
      contentType: file.type || 'image/jpeg',
      extension: file.name.split('.').pop()?.toLowerCase() || 'jpg',
    };
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return {
        blob: file,
        contentType: file.type || 'image/jpeg',
        extension: 'jpg',
      };
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    const prefersPng = file.type === 'image/png' && targetW <= 512 && targetH <= 512;
    const targetMime = prefersPng ? 'image/png' : 'image/webp';
    const targetExt = prefersPng ? 'png' : 'webp';

    const converted = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), targetMime, 0.86);
    });

    if (converted && converted.size > 0) {
      return {
        blob: converted,
        contentType: targetMime,
        extension: targetExt,
      };
    }
  } catch {
    // Fallback to raw file if browser canvas encoding fails
  }

  return {
    blob: file,
    contentType: file.type || 'image/jpeg',
    extension: file.name.split('.').pop()?.toLowerCase() || 'jpg',
  };
}
