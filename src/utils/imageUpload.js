const IMGBB_UPLOAD_MAX_DIM = 1080;
const IMGBB_UPLOAD_QUALITY = 0.8;

const TINY_FALLBACK_MAX_DIM = 480;
const TINY_FALLBACK_QUALITY = 0.55;

export function isImgBBConfigured() {
  const key = import.meta.env.VITE_IMGBB_API_KEY;
  return Boolean(key && key.trim() && !key.trim().toLowerCase().startsWith('your_'));
}

function compressImageToDataUrl(file, maxDimension, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression is unavailable on this device.'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Fallback helper (used ONLY if VITE_IMGBB_API_KEY is missing):
 * compresses to max 480px JPEG at quality 0.55.
 */
export async function compressTinyBase64(file) {
  return compressImageToDataUrl(file, TINY_FALLBACK_MAX_DIM, TINY_FALLBACK_QUALITY);
}

/**
 * Compresses an image client-side (max 1080px, JPEG 0.8) and uploads it to ImgBB.
 * Returns the short hosted URL (`https://i.ibb.co/...`).
 */
export async function uploadImageToImgBB(file) {
  const apiKey = import.meta.env.VITE_IMGBB_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('ImgBB API key (VITE_IMGBB_API_KEY) is not configured.');
  }

  const dataUrl = await compressImageToDataUrl(file, IMGBB_UPLOAD_MAX_DIM, IMGBB_UPLOAD_QUALITY);
  const base64Payload = dataUrl.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

  const formData = new FormData();
  formData.append('image', base64Payload);

  let response;
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error('Network error while uploading photo. Please check your connection and try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Handled below
  }

  if (!response.ok || !data?.success || !data?.data?.url) {
    const serverMessage = data?.error?.message || `Upload failed (${response.status}).`;
    throw new Error(serverMessage);
  }

  return data.data.url;
}
