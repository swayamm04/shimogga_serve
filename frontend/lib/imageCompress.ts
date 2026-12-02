export const MAX_UPLOAD_IMAGE_BYTES = 1024 * 1024; // 1 MB

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to decode image "${file.name}"`));
    };

    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(filename: string, ext: string): string {
  const cleanExt = ext.startsWith('.') ? ext : `.${ext}`;
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0) return `${filename}${cleanExt}`;
  return `${filename.slice(0, lastDot)}${cleanExt}`;
}

/**
 * Scales and compresses any uploaded raster image down until it fits within `maxBytes` (default 1 MB).
 * Files already <= `maxBytes`, non-image files, and SVGs are returned unchanged.
 */
export async function scaleImageDownToMaxSize(
  file: File,
  maxBytes = MAX_UPLOAD_IMAGE_BYTES
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return file;
  }

  if (file.size <= maxBytes) {
    return file;
  }

  let img: HTMLImageElement;
  try {
    img = await loadImageElement(file);
  } catch {
    return file;
  }

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  if (!naturalWidth || !naturalHeight) {
    return file;
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return file;
  }

  // Cap very large camera photos to 1920px on the longest edge before stepping down further if needed.
  const initialMaxSide = 1920;
  const longestSide = Math.max(naturalWidth, naturalHeight);
  let targetScale = longestSide > initialMaxSide ? initialMaxSide / longestSide : 1;

  // Prefer WebP for PNG/WebP/GIF to preserve transparency with compact lossy sizing; JPEG otherwise.
  const prefersAlpha = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/gif';
  let outputMime = prefersAlpha ? 'image/webp' : 'image/jpeg';

  let bestBlob: Blob | null = null;
  let bestMime = outputMime;

  const qualitySteps = [0.88, 0.78, 0.68, 0.56, 0.44];

  for (let dimPass = 0; dimPass < 6; dimPass++) {
    const width = Math.max(1, Math.round(naturalWidth * targetScale));
    const height = Math.max(1, Math.round(naturalHeight * targetScale));

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    if (outputMime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualitySteps) {
      let blob = await canvasToBlob(canvas, outputMime, quality);

      // Some browsers silently fall back from WebP to PNG (which ignores quality and stays huge).
      if (blob && outputMime === 'image/webp' && blob.type !== 'image/webp') {
        outputMime = 'image/jpeg';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        blob = await canvasToBlob(canvas, outputMime, quality);
      }

      if (!blob) continue;

      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
        bestMime = outputMime;
      }

      if (blob.size <= maxBytes) {
        const ext = outputMime === 'image/webp' ? 'webp' : 'jpg';
        return new File([blob], replaceExtension(file.name, ext), {
          type: outputMime,
          lastModified: Date.now(),
        });
      }
    }

    // Stop scaling down once longest edge is tiny
    if (Math.max(width, height) <= 320) {
      break;
    }

    targetScale *= 0.75;
  }

  if (bestBlob && bestBlob.size < file.size) {
    const ext = bestMime === 'image/webp' ? 'webp' : 'jpg';
    return new File([bestBlob], replaceExtension(file.name, ext), {
      type: bestMime,
      lastModified: Date.now(),
    });
  }

  return file;
}
