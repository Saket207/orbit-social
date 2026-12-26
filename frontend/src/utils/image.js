const MAX_SIDE = 1280;
const MAX_UPLOAD = 3 * 1024 * 1024;

// Shrinks a photo in the browser, so uploads are quick and the database stays small.
// A 5 MB phone photo usually ends up at 100 to 300 KB.
export async function shrinkImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file');

  // Redrawing a GIF would stop its animation, so GIFs are sent as they are.
  if (file.type === 'image/gif') {
    if (file.size > MAX_UPLOAD) throw new Error('GIF must be smaller than 3 MB');
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('That image could not be opened. Try a JPG or PNG.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  // JPEG has no transparency. Without this, clear areas would turn black.
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  if (!blob) throw new Error('That image could not be processed');
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}
